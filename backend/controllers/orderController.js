const db = require("../config/db");
const { randomUUID } = require("crypto");

// Convert dollars to cents
function toCents(value) {
  return Math.round(Number(value) * 100);
}

// Convert cents to dollars
function toMoney(value) {
  return value / 100;
}

// Parse JSON arrays
function parseArray(value) {
  if (Array.isArray(value)) return value;
  return value ? JSON.parse(value) : [];
}

// Create a new order
async function createOrder(req, res) {
  let connection;

  try {
    const {
      customer,
      items,
      coupon = "",
    } = req.body;

    connection = await db.getConnection();

    await connection.beginTransaction();

    let subtotal = 0;

    const orderItems = [];

    // Read every product from the database
    for (const item of items) {
      const [products] = await connection.execute(
        `SELECT * FROM products
         WHERE id = ? AND is_available = 1
         FOR UPDATE`,
        [item.productId]
      );

      if (products.length === 0) {
        await connection.rollback();

        return res.status(400).json({
          success: false,
          message: "Product not found or unavailable",
        });
      }

      const product = products[0];

      const availableExtras = parseArray(
        product.extras
      );

      const extraIds = item.extraIds || [];

      const selectedExtras = availableExtras.filter(
        (extra) => extraIds.includes(extra.id)
      );

      // Reject invalid extras
      if (selectedExtras.length !== extraIds.length) {
        await connection.rollback();

        return res.status(400).json({
          success: false,
          message: "Invalid product extras",
        });
      }

      const basePrice = toCents(product.price);

      const extrasPrice = selectedExtras.reduce(
        (sum, extra) => sum + toCents(extra.price),
        0
      );

      const lineTotal =
        (basePrice + extrasPrice) * item.quantity;

      subtotal += lineTotal;

      orderItems.push({
        productId: product.id,
        name: product.name,
        image: product.image,
        quantity: item.quantity,
        price: toMoney(basePrice),
        selectedExtras,
        instructions: item.instructions || "",
        lineTotal: toMoney(lineTotal),
      });
    }

    // Calculate discount
    const couponCode = coupon.trim().toUpperCase();

    const discount =
      couponCode === "FOOD10"
        ? Math.round(subtotal * 0.1)
        : 0;

    // Calculate delivery fee
    const delivery = subtotal >= 4000 ? 0 : 300;

    // Calculate final total
    const total = subtotal - discount + delivery;

    // Protect database monetary limits
    if (subtotal > 9999999999 || total > 9999999999) {
      await connection.rollback();

      return res.status(400).json({
        success: false,
        message: "Order total is too large",
      });
    }

    // Generate a unique order number
    const orderNumber =
      "FH-" +
      randomUUID()
        .replace(/-/g, "")
        .slice(0, 16)
        .toUpperCase();

    // Save order
    const [result] = await connection.execute(
      `INSERT INTO orders (
        order_number,
        user_id,
        customer_name,
        customer_email,
        customer_phone,
        city,
        street,
        building,
        notes,
        subtotal,
        delivery_fee,
        discount,
        coupon_code,
        total,
        payment_method,
        status
      ) VALUES (
        ?, ?, ?, ?, ?, ?, ?, ?,
        ?, ?, ?, ?, ?, ?, ?, ?
      )`,
      [
        orderNumber,
        req.user.id,
        customer.name,
        customer.email,
        customer.phone,
        customer.city,
        customer.street,
        customer.building || "",
        customer.notes || "",
        toMoney(subtotal),
        toMoney(delivery),
        toMoney(discount),
        couponCode === "FOOD10" ? couponCode : null,
        toMoney(total),
        "Cash on Delivery",
        0,
      ]
    );

    const orderId = result.insertId;

    // Save order items
    for (const item of orderItems) {
      await connection.execute(
        `INSERT INTO order_items (
          order_id,
          product_id,
          product_name,
          product_image,
          quantity,
          price,
          selected_extras,
          instructions,
          line_total
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          orderId,
          item.productId,
          item.name,
          item.image,
          item.quantity,
          item.price,
          JSON.stringify(item.selectedExtras),
          item.instructions,
          item.lineTotal,
        ]
      );
    }

    // Confirm transaction
    await connection.commit();

    return res.status(201).json({
      success: true,
      message: "Order created successfully",
      order: {
        id: orderId,
        orderNumber,
        status: 0,
        paymentMethod: "Cash on Delivery",
        pricing: {
          subtotal: toMoney(subtotal),
          discount: toMoney(discount),
          delivery: toMoney(delivery),
          total: toMoney(total),
        },
        items: orderItems,
      },
    });
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }

    console.error("Create order error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
}

// Format an order
function formatOrder(order) {
  return {
    id: order.id,
    orderNumber: order.order_number,
    userId: order.user_id,

    customer: {
      name: order.customer_name,
      email: order.customer_email,
      phone: order.customer_phone,
      city: order.city,
      street: order.street,
      building: order.building,
      notes: order.notes,
    },

    pricing: {
      subtotal: Number(order.subtotal),
      delivery: Number(order.delivery_fee),
      discount: Number(order.discount),
      total: Number(order.total),
    },

    coupon: order.coupon_code,
    status: order.status,
    paymentMethod: order.payment_method,
    createdAt: order.created_at,
    updatedAt: order.updated_at,
  };
}

// GET current user's orders
async function getMyOrders(req, res) {
  try {
    const [orders] = await db.execute(
      `SELECT * FROM orders
       WHERE user_id = ?
       ORDER BY id DESC`,
      [req.user.id]
    );

    return res.status(200).json({
      success: true,
      count: orders.length,
      orders: orders.map(formatOrder),
    });
  } catch (error) {
    console.error(error.message);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}

// GET all orders - Admin only
async function getOrders(req, res) {
  try {
    const [orders] = await db.execute(
      "SELECT * FROM orders ORDER BY id DESC"
    );

    return res.status(200).json({
      success: true,
      count: orders.length,
      orders: orders.map(formatOrder),
    });
  } catch (error) {
    console.error(error.message);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}

// GET one order
async function getOrder(req, res) {
  try {
    const [orders] = await db.execute(
      "SELECT * FROM orders WHERE id = ?",
      [req.params.id]
    );

    if (orders.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    const order = orders[0];

    // Only the owner or admin can view the order
    if (
      order.user_id !== req.user.id &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const [items] = await db.execute(
      `SELECT * FROM order_items
       WHERE order_id = ? ORDER BY id ASC`,
      [order.id]
    );

    return res.status(200).json({
      success: true,

      order: {
        ...formatOrder(order),

        items: items.map((item) => ({
          id: item.id,
          productId: item.product_id,
          name: item.product_name,
          image: item.product_image,
          quantity: item.quantity,
          price: Number(item.price),
          selectedExtras: parseArray(
            item.selected_extras
          ),
          instructions: item.instructions,
          lineTotal: Number(item.line_total),
        })),
      },
    });
  } catch (error) {
    console.error(error.message);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}

// UPDATE order status - Admin only
async function updateOrderStatus(req, res) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const [result] = await db.execute(
      "UPDATE orders SET status = ? WHERE id = ?",
      [status, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Order status updated successfully",
      order: {
        id: Number(id),
        status,
      },
    });
  } catch (error) {
    console.error(error.message);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}

module.exports = {
  createOrder,
  getMyOrders,
  getOrders,
  getOrder,
  updateOrderStatus,
};