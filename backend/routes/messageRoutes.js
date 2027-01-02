const express = require("express");

const {
  body,
  param,
} = require("express-validator");

const {
  createMessage,
  getMessages,
  getMessage,
  updateMessageStatus,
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

const validateId = [
  param("id")
    .isInt({ min: 1 })
    .withMessage("Invalid message ID"),
];

// ====================================
// SEND MESSAGE - PUBLIC
// ====================================

router.post(
  "/",

  [
    body("name")
      .isString()
      .trim()
      .isLength({ min: 2, max: 100 })
      .withMessage(
        "Name must be between 2 and 100 characters"
      ),

    body("email")
      .isString()
      .trim()
      .isLength({ max: 150 })
      .isEmail()
      .withMessage("Invalid email address"),

    body("subject")
      .isString()
      .trim()
      .isLength({ min: 1, max: 150 })
      .withMessage(
        "Subject must be between 1 and 150 characters"
      ),

    body("message")
      .isString()
      .trim()
      .isLength({ min: 10, max: 500 })
      .withMessage(
        "Message must be between 10 and 500 characters"
      ),
  ],

  validate,
  createMessage
);

// ====================================
// GET ALL MESSAGES - ADMIN
// ====================================

router.get(
  "/",
  protect,
  authorize("admin"),
  getMessages
);

// ====================================
// GET SINGLE MESSAGE - ADMIN
// ====================================

router.get(
  "/:id",
  protect,
  authorize("admin"),
  validateId,
  validate,
  getMessage
);

// ====================================
// UPDATE MESSAGE STATUS - ADMIN
// ====================================

router.patch(
  "/:id/read",

  protect,
  authorize("admin"),

  [
    ...validateId,

    body("isRead")
      .custom((value) => {
        if (typeof value !== "boolean") {
          throw new Error(
            "isRead must be a boolean"
          );
        }

        return true;
      }),
  ],

  validate,
  updateMessageStatus
);

// ====================================
// DELETE MESSAGE - ADMIN
// ====================================

router.delete(
  "/:id",
  protect,
  authorize("admin"),
  validateId,
  validate,
  deleteMessage
);

module.exports = router;