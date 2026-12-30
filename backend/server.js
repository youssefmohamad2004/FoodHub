const express = require("express");
const cors = require("cors");
require("dotenv").config();

// Create Express application
const app = express();

// Allow frontend requests
app.use(cors());

// Read JSON data
app.use(express.json());

// Test route
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "FoodHub Backend is running",
  });
});

// Server port
const PORT = process.env.PORT || 5000;

// Start server
app.listen(PORT, () => {
  console.log(`FoodHub Server running on port ${PORT}`);
});