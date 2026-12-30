const express = require("express");
const { body } = require("express-validator");

const {
  signup,
  login,
  getMe,
} = require("../controllers/authController");

const {
  protect,
} = require("../middleware/authMiddleware");

const validate = require("../middleware/validate");

const router = express.Router();

// POST /api/auth/signup
router.post(
  "/signup",
  [
    body("name")
      .isString()
      .bail()
      .trim()
      .isLength({ min: 2, max: 100 })
      .withMessage("Name must contain 2 to 100 characters"),

    body("email")
      .isString()
      .bail()
      .trim()
      .isLength({ max: 150 })
      .isEmail()
      .withMessage("Enter a valid email address")
      .normalizeEmail(),

    body("password")
      .isString()
      .bail()
      .isLength({ min: 8 })
      .withMessage("Password must contain at least 8 characters")
      .custom((value) => {
        if (Buffer.byteLength(value, "utf8") > 72) {
          throw new Error("Password is too long");
        }
        return true;
      }),
  ],
  validate,
  signup
);

// POST /api/auth/login
router.post(
  "/login",
  [
    body("email")
      .isString()
      .bail()
      .trim()
      .isLength({ max: 150 })
      .isEmail()
      .withMessage("Enter a valid email address")
      .normalizeEmail(),

    body("password")
      .isString()
      .bail()
      .notEmpty()
      .withMessage("Password is required")
      .custom((value) => {
        if (Buffer.byteLength(value, "utf8") > 72) {
          throw new Error("Password is too long");
        }
        return true;
      }),
  ],
  validate,
  login
);
// GET /api/auth/me
router.get("/me", protect, getMe);
module.exports = router;