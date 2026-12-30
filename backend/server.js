const express = require("express");
const cors = require("cors");
require("dotenv").config();

// Import database connection
const db = require("./config/db");

// Create Express application
const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Test route
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "FoodHub Backend is running",
  });
});

// Database connection test
app.get("/api/health", async (req, res) => {
  try {
    await db.query("SELECT 1");

    res.json({
      success: true,
      message: "FoodHub API is running",
      database: "Connected",
    });
  } catch (error) {
    console.error(error.message);

    res.status(500).json({
      success: false,
      message: "Database connection failed",
    });
  }
});

// Server port
const PORT = process.env.PORT || 5000;

// Start server
async function startServer() {
  try {
    // Test database connection
    await db.query("SELECT 1");

    console.log("MySQL connected successfully");

    app.listen(PORT, () => {
      console.log(
        `FoodHub Server running on port ${PORT}`
      );
    });
  } catch (error) {
    console.error(
      "Database connection error:",
      error.message
    );

    process.exit(1);
  }
}

startServer();