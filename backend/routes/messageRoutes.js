const express = require("express");

const {
  body,
  param,
} = require("express-validator");

const {
  createMessage,
  getMessages,
  getMessage,
  deleteMessage,
} = require("../controllers/messageController");

const {
  protect,
} = require("../middleware/authMiddleware");

const {
  authorize,
} = require("../middleware/roleMiddleware");

const validate = require("../middleware/validate");

const router = express.Router();

// Validate message ID
const validateId = param("id")
  .isInt({ min: 1, max: 2147483647 })
  .withMessage("Invalid message ID");

// Validate contact form
const messageValidation = [
  body("name")
    .isString()
    .bail()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage("Enter a valid name"),

  body("email")
    .isString()
    .bail()
    .trim()
    .isLength({ max: 150 })
    .isEmail()
    .withMessage("Enter a valid email address"),

  body("subject")
    .isString()
    .bail()
    .trim()
    .isLength({ min: 1, max: 150 })
    .withMessage("Enter a valid subject"),

  body("message")
    .isString()
    .bail()
    .trim()
    .isLength({ min: 10, max: 500 })
    .withMessage(
      "Message must contain 10 to 500 characters"
    ),
];

// Public: Send a message
router.post(
  "/",
  messageValidation,
  validate,
  createMessage
);

// Admin: Read all messages
router.get(
  "/",
  protect,
  authorize("admin"),
  getMessages
);

// Admin: Read one message
router.get(
  "/:id",
  protect,
  authorize("admin"),
  validateId,
  validate,
  getMessage
);

// Admin: Delete a message
router.delete(
  "/:id",
  protect,
  authorize("admin"),
  validateId,
  validate,
  deleteMessage
);

module.exports = router;