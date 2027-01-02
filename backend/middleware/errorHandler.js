// Handle unknown API routes

function notFound(req, res) {
  return res.status(404).json({
    success: false,
    message: "API route not found",
  });
}

// Global error handler

function errorHandler(err, req, res, next) {
  console.error("Server error:", err.message);

  if (res.headersSent) {
    return next(err);
  }

  if (err.type === "entity.parse.failed") {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON request",
    });
  }

  if (err.type === "entity.too.large") {
    return res.status(413).json({
      success: false,
      message: "Request body is too large",
    });
  }

  if (err.message === "CORS_NOT_ALLOWED") {
    return res.status(403).json({
      success: false,
      message: "Origin not allowed",
    });
  }

  return res.status(500).json({
    success: false,
    message: "Internal server error",
  });
}

module.exports = {
  notFound,
  errorHandler,
};