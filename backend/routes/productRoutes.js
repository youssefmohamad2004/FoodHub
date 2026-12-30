const express = require("express");
const {
  body,
  param,
  query,
} = require("express-validator");

const {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
} = require("../controllers/productController");

const {
  protect,
} = require("../middleware/authMiddleware");

const {
  authorize,
} = require("../middleware/roleMiddleware");

const validate = require("../middleware/validate");

const router = express.Router();

// Validate product ID
const validateId = param("id")
  .isInt({ min: 1, max: 2147483647 })
  .withMessage("Invalid product ID");

// Product validation rules
const productValidation = [
  body("categoryId")
    .isInt({ min: 1, max: 2147483647 })
    .withMessage("Invalid category ID")
    .toInt(),

  body("name")
    .isString()
    .bail()
    .trim()
    .isLength({ min: 2, max: 150 })
    .withMessage("Invalid product name"),

  body("slug")
    .isString()
    .bail()
    .isLength({ min: 2, max: 150 })
    .matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .withMessage("Invalid product slug"),

  body("price")
    .isFloat({ min: 0.01, max: 99999999.99 })
    .withMessage("Invalid product price")
    .toFloat(),

  body("image")
    .isString()
    .bail()
    .isLength({ max: 500 })
    .isURL({
      protocols: ["http", "https"],
      require_protocol: true,
    })
    .withMessage("Enter a valid image URL"),

  body("fallbackImage")
    .optional({ nullable: true })
    .isString()
    .isLength({ max: 255 }),

  body("description")
    .isString()
    .bail()
    .trim()
    .isLength({ min: 5, max: 5000 })
    .withMessage("Invalid product description"),

  body("ingredients")
    .isArray({ max: 50 })
    .withMessage("Ingredients must be an array"),

  body("ingredients.*")
    .isString()
    .bail()
    .trim()
    .isLength({ min: 1, max: 150 }),

  body("rating")
    .optional()
    .isFloat({ min: 0, max: 5 })
    .toFloat(),

  body("reviewCount")
    .optional()
    .isInt({ min: 0, max: 2147483647 })
    .toInt(),

  body("prepTime")
    .optional()
    .isInt({ min: 1, max: 180 })
    .toInt(),

  body("isPopular")
    .optional()
    .isBoolean({ strict: true }),

  body("isFeatured")
    .optional()
    .isBoolean({ strict: true }),

  body("isAvailable")
    .optional()
    .isBoolean({ strict: true }),

  body("extras")
    .isArray({ max: 30 })
    .withMessage("Extras must be an array")
    .bail()
    .custom((extras) => {
      const ids = extras.map((extra) => extra?.id);

      if (new Set(ids).size !== ids.length) {
        throw new Error("Extra IDs must be unique");
      }

      return true;
    }),

  body("extras.*.id")
    .isString()
    .bail()
    .trim()
    .isLength({ min: 1, max: 100 }),

  body("extras.*.name")
    .isString()
    .bail()
    .trim()
    .isLength({ min: 1, max: 100 }),

  body("extras.*.price")
    .isFloat({ min: 0, max: 1000 })
    .toFloat(),
];

// Public routes
router.get(
  "/",
  [
    query("category")
      .optional()
      .isString()
      .isLength({ max: 100 }),

    query("search")
      .optional()
      .isString()
      .isLength({ max: 150 }),
  ],
  validate,
  getProducts
);

router.get(
  "/:id",
  validateId,
  validate,
  getProduct
);

// Admin routes
router.post(
  "/",
  protect,
  authorize("admin"),
  productValidation,
  validate,
  createProduct
);

router.put(
  "/:id",
  protect,
  authorize("admin"),
  validateId,
  productValidation,
  validate,
  updateProduct
);

router.delete(
  "/:id",
  protect,
  authorize("admin"),
  validateId,
  validate,
  deleteProduct
);

module.exports = router;