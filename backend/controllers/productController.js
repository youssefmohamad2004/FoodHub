const db = require("../config/db");

// Base query with category information
const productQuery = `
  SELECT p.*, c.name AS category
  FROM products p
  INNER JOIN categories c
  ON p.category_id = c.id
`;

// Convert JSON database fields
function parseArray(value) {
  if (Array.isArray(value)) return value;

  return value ? JSON.parse(value) : [];
}

// Convert database product to frontend format
function formatProduct(product) {
  return {
    id: product.id,
    categoryId: product.category_id,
    name: product.name,
    slug: product.slug,
    category: product.category,
    price: Number(product.price),
    image: product.image,
    fallbackImage: product.fallback_image,
    description: product.description,
    ingredients: parseArray(product.ingredients),
    rating: Number(product.rating),
    reviewCount: product.review_count,
    prepTime: product.prep_time,
    isPopular: Boolean(product.is_popular),
    isFeatured: Boolean(product.is_featured),
    isAvailable: Boolean(product.is_available),
    extras: parseArray(product.extras),
    createdAt: product.created_at,
    updatedAt: product.updated_at,
  };
}

// Handle database errors
function handleError(res, error) {
  if (error.code === "ER_DUP_ENTRY") {
    return res.status(409).json({
      success: false,
      message: "Product slug already exists",
    });
  }

  if (error.code === "ER_NO_REFERENCED_ROW_2") {
    return res.status(400).json({
      success: false,
      message: "Invalid category",
    });
  }

  console.error("Product error:", error.message);

  return res.status(500).json({
    success: false,
    message: "Internal server error",
  });
}

// Prepare product values for INSERT and UPDATE
function productValues(body) {
  return [
    body.categoryId,
    body.name,
    body.slug,
    body.price,
    body.image,
    body.fallbackImage || null,
    body.description,
    JSON.stringify(body.ingredients),
    body.rating ?? 0,
    body.reviewCount ?? 0,
    body.prepTime ?? 15,
    body.isPopular ? 1 : 0,
    body.isFeatured ? 1 : 0,
    body.isAvailable === false ? 0 : 1,
    JSON.stringify(body.extras),
  ];
}

// GET all products
async function getProducts(req, res) {
  try {
    const { category, search } = req.query;

    let sql = productQuery + " WHERE 1 = 1";
    const values = [];

    // Filter by category
    if (category && category !== "All") {
      sql += " AND c.name = ?";
      values.push(category);
    }

    // Search by name or description
    if (search) {
      sql += `
        AND (
          p.name LIKE ?
          OR p.description LIKE ?
        )
      `;

      values.push(`%${search}%`, `%${search}%`);
    }

    sql += " ORDER BY p.id ASC";

    const [rows] = await db.execute(sql, values);

    const products = rows.map(formatProduct);

    return res.status(200).json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    return handleError(res, error);
  }
}

// GET one product by ID
async function getProduct(req, res) {
  try {
    const [rows] = await db.execute(
      productQuery + " WHERE p.id = ?",
      [req.params.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    return res.status(200).json({
      success: true,
      product: formatProduct(rows[0]),
    });
  } catch (error) {
    return handleError(res, error);
  }
}

// CREATE a product
async function createProduct(req, res) {
  try {
    const [result] = await db.execute(
      `INSERT INTO products (
        category_id,
        name,
        slug,
        price,
        image,
        fallback_image,
        description,
        ingredients,
        rating,
        review_count,
        prep_time,
        is_popular,
        is_featured,
        is_available,
        extras
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      productValues(req.body)
    );

    const [rows] = await db.execute(
      productQuery + " WHERE p.id = ?",
      [result.insertId]
    );

    return res.status(201).json({
      success: true,
      message: "Product created successfully",
      product: formatProduct(rows[0]),
    });
  } catch (error) {
    return handleError(res, error);
  }
}

// UPDATE a product
async function updateProduct(req, res) {
  try {
    const { id } = req.params;

    const [result] = await db.execute(
      `UPDATE products SET
        category_id = ?,
        name = ?,
        slug = ?,
        price = ?,
        image = ?,
        fallback_image = ?,
        description = ?,
        ingredients = ?,
        rating = ?,
        review_count = ?,
        prep_time = ?,
        is_popular = ?,
        is_featured = ?,
        is_available = ?,
        extras = ?
      WHERE id = ?`,
      [...productValues(req.body), id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const [rows] = await db.execute(
      productQuery + " WHERE p.id = ?",
      [id]
    );

    return res.status(200).json({
      success: true,
      message: "Product updated successfully",
      product: formatProduct(rows[0]),
    });
  } catch (error) {
    return handleError(res, error);
  }
}

// DELETE a product
async function deleteProduct(req, res) {
  try {
    const [result] = await db.execute(
      "DELETE FROM products WHERE id = ?",
      [req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    return handleError(res, error);
  }
}

module.exports = {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
};