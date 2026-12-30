const express = require("express");
const { body, param } = require("express-validator");

const {
  getCategories,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory,
} = require("../controllers/categoryController");

const {
  protect,
} = require("../middleware/authMiddleware");

const {
  authorize,
} = require("../middleware/roleMiddleware");

const validate = require("../middleware/validate");

const router = express.Router();

// Validate category ID
const validateId = param("id")
  .isInt({ min: 1, max: 2147483647 })
  .withMessage("Invalid category ID");

// Validate category name
const validateName = body("name")
  .isString()
  .bail()
  .trim()
  .isLength({ min: 2, max: 100 })
  .withMessage("Category name must contain 2 to 100 characters");

// Public routes
router.get("/", getCategories);

router.get(
  "/:id",
  validateId,
  validate,
  getCategory
);

// Admin routes
router.post(
  "/",
  protect,
  authorize("admin"),
  validateName,
  validate,
  createCategory
);

router.put(
  "/:id",
  protect,
  authorize("admin"),
  validateId,
  validateName,
  validate,
  updateCategory
);

router.delete(
  "/:id",
  protect,
  authorize("admin"),
  validateId,
  validate,
  deleteCategory
);

module.exports = router;