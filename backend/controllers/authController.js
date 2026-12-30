const bcrypt = require("bcryptjs");
const db = require("../config/db");

// Register a new customer
async function signup(req, res) {
  try {
    const { name, email, password } = req.body;

    // Check if email already exists
    const [existingUsers] = await db.execute(
      "SELECT id FROM users WHERE email = ?",
      [email]
    );

    if (existingUsers.length > 0) {
      return res.status(409).json({
        success: false,
        message: "Email is already registered",
      });
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash(
      password,
      12
    );

    // Insert the new user
    const [result] = await db.execute(
      `INSERT INTO users
       (name, email, password, role)
       VALUES (?, ?, ?, ?)`,
      [name, email, hashedPassword, "customer"]
    );

    // Return the new user without password
    return res.status(201).json({
      success: true,
      message: "Account created successfully",
      user: {
        id: result.insertId,
        name,
        email,
        role: "customer",
      },
    });
  } catch (error) {
    // Handle duplicate email requests
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message: "Email is already registered",
      });
    }

    console.error("Signup error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}

module.exports = {
  signup,
};