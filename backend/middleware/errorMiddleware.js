const AppError = require("../utils/appError");

/**
 * Centralized Global Error Handling Middleware
 */
const errorHandler = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || "error";

  let error = { ...err, message: err.message, name: err.name, stack: err.stack };

  // Handle Mongoose Invalid ObjectId CastError
  if (err.name === "CastError") {
    const message = `Invalid ${err.path}: ${err.value}`;
    error = new AppError(message, 400);
  }

  // Handle Mongoose Duplicate Key E11000 Error
  if (err.code === 11000) {
    const value = err.errmsg ? err.errmsg.match(/(["'])(\\?.)*?\1/)[0] : "duplicate value";
    const message = `Duplicate field value: ${value}. Please use another value.`;
    error = new AppError(message, 400);
  }

  // Handle Mongoose ValidationError
  if (err.name === "ValidationError") {
    const errors = Object.values(err.errors).map((el) => el.message);
    const message = `Invalid input data. ${errors.join(". ")}`;
    error = new AppError(message, 400);
  }

  // Handle JWT Invalid Token Error
  if (err.name === "JsonWebTokenError") {
    error = new AppError("Invalid token. Please log in again.", 401);
  }

  // Handle JWT Expired Token Error
  if (err.name === "TokenExpiredError") {
    error = new AppError("Token expired. Please log in again.", 401);
  }

  // Handle Zod Error
  if (err.name === "ZodError" || err.issues) {
    const issues = err.issues || err.errors || [];
    const details = issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ");
    error = new AppError(`Validation Failed: ${details}`, 400);
  }

  // Log error in non-production
  if (process.env.NODE_ENV !== "production") {
    console.error("💥 Error caught by errorMiddleware:", err);
  }

  res.status(error.statusCode || 500).json({
    success: false,
    status: error.status || "error",
    message: error.message || "Internal Server Error",
    ...(process.env.NODE_ENV === "development" && { stack: error.stack }),
  });
};

module.exports = errorHandler;
