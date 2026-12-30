const db = require("../config/db");

// CREATE a new contact message
async function createMessage(req, res) {
  try {
    const {
      name,
      email,
      subject,
      message,
    } = req.body;

    const [result] = await db.execute(
      `INSERT INTO contact_messages
       (name, email, subject, message)
       VALUES (?, ?, ?, ?)`,
      [name, email, subject, message]
    );

    return res.status(201).json({
      success: true,
      message: "Message sent successfully",
      messageId: result.insertId,
    });
  } catch (error) {
    console.error(
      "Create message error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}

// GET all messages - Admin only
async function getMessages(req, res) {
  try {
    const [messages] = await db.execute(
      `SELECT * FROM contact_messages
       ORDER BY id DESC`
    );

    return res.status(200).json({
      success: true,
      count: messages.length,
      messages,
    });
  } catch (error) {
    console.error(
      "Get messages error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}

// GET one message - Admin only
async function getMessage(req, res) {
  try {
    const { id } = req.params;

    const [messages] = await db.execute(
      `SELECT * FROM contact_messages
       WHERE id = ?`,
      [id]
    );

    if (messages.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Message not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: messages[0],
    });
  } catch (error) {
    console.error(
      "Get message error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}

// DELETE a message - Admin only
async function deleteMessage(req, res) {
  try {
    const { id } = req.params;

    const [result] = await db.execute(
      `DELETE FROM contact_messages
       WHERE id = ?`,
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Message not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Message deleted successfully",
    });
  } catch (error) {
    console.error(
      "Delete message error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}

module.exports = {
  createMessage,
  getMessages,
  getMessage,
  deleteMessage,
};