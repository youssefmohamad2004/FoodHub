require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");

const db = require("./config/db");

// Routes

const authRoutes = require("./routes/authRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const productRoutes = require("./routes/productRoutes");
const orderRoutes = require("./routes/orderRoutes");
const messageRoutes = require("./routes/messageRoutes");

// Security middleware

const {
  apiLimiter,
  authLimiter,
  contactLimiter,
} = require("./middleware/security");

// Error middleware

const {
  notFound,
  errorHandler,
} = require("./middleware/errorHandler");

const app = express();

const PORT = process.env.PORT || 5000;

// ====================================
// SECURITY
// ====================================

// Hide Express information

app.disable("x-powered-by");

// Secure HTTP headers

app.use(helmet());

// Allowed frontend origins

const allowedOrigins = (
  process.env.CLIENT_URL ||
  "http://localhost:5173"
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

// CORS configuration

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(
        new Error("CORS_NOT_ALLOWED")
      );
    },

    methods: [
      "GET",
      "POST",
      "PUT",
      "PATCH",
      "DELETE",
      "OPTIONS",
    ],

    allowedHeaders: [
      "Content-Type",
      "Authorization",
    ],
  })
);

// Limit request body size

app.use(express.json({ limit: "1mb" }));

// General API rate limit

app.use("/api", apiLimiter);

// Authentication protection

app.post("/api/auth/login", authLimiter);

app.post("/api/auth/signup", authLimiter);

// Contact form protection

app.post("/api/messages", contactLimiter);

// ====================================
// SERVER ROUTES
// ====================================

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "FoodHub API is running",
  });
});

// Database health check

app.get("/api/health", async (req, res) => {
  try {
    await db.query("SELECT 1");

    return res.status(200).json({
      success: true,
      message: "FoodHub API is healthy",
      database: "Connected",
    });

  } catch (error) {
    return res.status(503).json({
      success: false,
      message: "Service unavailable",
      database: "Disconnected",
    });
  }
});

// ====================================
// API ROUTES
// ====================================

app.use("/api/auth", authRoutes);

app.use("/api/categories", categoryRoutes);

app.use("/api/products", productRoutes);

app.use("/api/orders", orderRoutes);

app.use("/api/messages", messageRoutes);

// ====================================
// ERROR HANDLING
// ====================================

app.use(notFound);

app.use(errorHandler);

// ====================================
// START SERVER
// ====================================

async function startServer() {
  try {
    const requiredVariables = [
      "DB_HOST",
      "DB_USER",
      "DB_NAME",
      "JWT_SECRET",
    ];

    for (const variable of requiredVariables) {
      if (!process.env[variable]) {
        throw new Error(
          `Missing environment variable: ${variable}`
        );
      }
    }

    if (process.env.JWT_SECRET.length < 32) {
      throw new Error(
        "JWT_SECRET must be at least 32 characters"
      );
    }

    await db.query("SELECT 1");

    console.log("MySQL connected successfully");

    app.listen(PORT, () => {
      console.log(
        `FoodHub API running on port ${PORT}`
      );

      console.log(
        `Environment: ${process.env.NODE_ENV || "development"}`
      );
    });

  } catch (error) {
    console.error(
      "Server startup failed:",
      error.message
    );

    process.exit(1);
  }
}

startServer();