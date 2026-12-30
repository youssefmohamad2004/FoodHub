const express = require("express");

const {
  body,
  param,
} = require("express-validator");

const {
  createOrder,
  getMyOrders,
  getOrders,
  getOrder,
  updateOrderStatus,
} = require("../controllers/orderController");

const {
  protect,
} = require("../middleware/authMiddleware");

const {
  authorize,
} = require("../middleware/roleMiddleware");

const validate = require("../middleware/validate");

const router = express.Router();

// Validate order ID
const validateId = param("id")
  .isInt({ min: 1, max: 2147483647 })
  .withMessage("Invalid order ID");

// Order validation
const orderValidation = [
  body("customer.name")
    .isString()
    .bail()
    .trim()
    .isLength({ min: 2, max: 100 }),

  body("customer.email")
    .isEmail()
    .isLength({ max: 150 }),

  body("customer.phone")
    .isString()
    .bail()
    .matches(/^\+?[\d\s()-]{7,20}$/)
    .custom((value) => {
      const digits = value.replace(/\D/g, "");

      return digits.length >= 7 &&
             digits.length <= 15;
    })
    .withMessage("Invalid phone number"),

  body("customer.city")
    .isString()
    .bail()
    .trim()
    .isLength({ min: 2, max: 100 }),

  body("customer.street")
    .isString()
    .bail()
    .trim()
    .isLength({ min: 2, max: 255 }),

  body("customer.building")
    .optional()
    .isString()
    .trim()
    .isLength({ max: 150 }),

  body("customer.notes")
    .optional()
    .isString()
    .isLength({ max: 500 }),

  body("items")
    .isArray({ min: 1, max: 50 })
    .withMessage("Order must contain products"),

  body("items.*.productId")
    .isInt({ min: 1, max: 2147483647 })
    .toInt(),

  body("items.*.quantity")
    .isInt({ min: 1, max: 50 })
    .toInt(),

  body("items.*.extraIds")
    .optional()
    .isArray({ max: 30 })
    .bail()
    .custom((ids) => {
      return new Set(ids).size === ids.length;
    })
    .withMessage("Invalid or duplicate extras"),

  body("items.*.extraIds.*")
    .isString()
    .isLength({ min: 1, max: 100 }),

  body("items.*.instructions")
    .optional()
    .isString()
    .isLength({ max: 500 }),

  body("coupon")
    .optional()
    .isString()
    .trim()
    .isLength({ max: 50 }),
];

// Create an order
router.post(
  "/",
  protect,
  orderValidation,
  validate,
  createOrder
);

// Get current user's orders
router.get(
  "/my",
  protect,
  getMyOrders
);

// Admin: Get all orders
router.get(
  "/",
  protect,
  authorize("admin"),
  getOrders
);

// Get order details
router.get(
  "/:id",
  protect,
  validateId,
  validate,
  getOrder
);

// Admin: Update order status
router.patch(
  "/:id/status",
  protect,
  authorize("admin"),
  validateId,

  body("status")
    .isInt({ min: 0, max: 4 })
    .withMessage("Invalid order status")
    .toInt(),

  validate,
  updateOrderStatus
);

module.exports = router;