const rateLimit = require("express-rate-limit");

// Simple helper jo rate limiter banata hai (har 15 minute window)
const createLimiter = (maxRequests, message, skipSuccess = false) =>
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: maxRequests,
    skipSuccessfulRequests: skipSuccess,
    statusCode: 429,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { success: false, message },
  });

const loginLimit = createLimiter(5, "Too many login attempts. Try again later.", true);
const authLimit = createLimiter(10, "Too many auth requests. Try again later.");
const aiLimit = createLimiter(20, "AI limit reached. Please wait a few minutes.");
const apiLimit = createLimiter(200, "Too many requests. Please slow down.");

module.exports = { loginLimit, authLimit, aiLimit, apiLimit };
