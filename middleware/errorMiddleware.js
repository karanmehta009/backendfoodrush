// ─────────────────────────────────────────────
// middleware/errorMiddleware.js
// Global error handler (fixes "errrorHandler" typo)
// ─────────────────────────────────────────────

export const errorHandler = (err, req, res, _next) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || "Internal server error";

  // Log error in development
  if (process.env.NODE_ENV !== "production") {
    console.error(`❌ [${req.method}] ${req.originalUrl}:`, err.stack || err);
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV !== "production" && { stack: err.stack }),
  });
};

// Custom error class for throwing with status codes
export class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
    Error.captureStackTrace(this, this.constructor);
  }
}

// Async handler wrapper — eliminates try/catch in every controller
export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};