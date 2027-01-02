const db = require("../config/db");

// ====================================
// CREATE MESSAGE - PUBLIC
// ====================================

async function createMessage(req, res) {
  try {
    const { name, email, subject, message } = req.body;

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
    console.error("Create message error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to send message",
    });
  }
}

// ====================================
// GET ALL MESSAGES - ADMIN
// ====================================

async function getMessages(req, res) {
  try {
    const [messages] = await db.execute(
      `SELECT *
       FROM contact_messages
       ORDER BY created_at DESC, id DESC`
    );

    return res.status(200).json({
      success: true,
      count: messages.length,
      messages,
    });

  } catch (error) {
    console.error("Get messages error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load messages",
    });
  }
}

// ====================================
// GET SINGLE MESSAGE - ADMIN
// ====================================

async function getMessage(req, res) {
  try {
    const { id } = req.params;

    const [messages] = await db.execute(
      `SELECT *
       FROM contact_messages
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
    console.error("Get message error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load message",
    });
  }
}

// ====================================
// UPDATE READ STATUS - ADMIN
// ====================================

async function updateMessageStatus(req, res) {
  try {
    const { id } = req.params;
    const { isRead } = req.body;

    const [result] = await db.execute(
      `UPDATE contact_messages
       SET is_read = ?
       WHERE id = ?`,
      [isRead ? 1 : 0, id]
    );

    if (result.affectedRows === 0) {
      const [messages] = await db.execute(
        "SELECT id FROM contact_messages WHERE id = ?",
        [id]
      );

      if (messages.length === 0) {
        return res.status(404).json({
          success: false,
          message: "Message not found",
        });
      }
    }

    return res.status(200).json({
      success: true,
      message: isRead
        ? "Message marked as read"
        : "Message marked as unread",
      data: {
        id: Number(id),
        is_read: isRead ? 1 : 0,
      },
    });

  } catch (error) {
    console.error("Update message error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update message",
    });
  }
}

// ====================================
// DELETE MESSAGE - ADMIN
// ====================================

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
    console.error("Delete message error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete message",
    });
  }
}

module.exports = {
  createMessage,
  getMessages,
  getMessage,
  updateMessageStatus,
  deleteMessage,
};