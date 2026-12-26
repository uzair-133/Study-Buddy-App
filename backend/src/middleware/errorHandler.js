const { isProduction } = require("../config/cors");

// Jab koi ghalat URL hit ho to 404 bhejo
const notFound = (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
};

// Koi bhi unexpected error aaye to clean JSON response bhejo
const errorHandler = (err, req, res, next) => {
  if (err.message === "Not allowed by CORS") {
    return res.status(403).json({ success: false, message: "Origin not allowed by CORS" });
  }

  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ success: false, message: "Invalid JSON body" });
  }

  if (err.name === "CastError" || err.name === "ValidationError") {
    return res.status(400).json({ success: false, message: "Invalid input data" });
  }

  console.error("Server Error:", err.message);

  res.status(err.status || 500).json({
    success: false,
    message: isProduction ? "Internal server error" : err.message,
  });
};

module.exports = { notFound, errorHandler };
