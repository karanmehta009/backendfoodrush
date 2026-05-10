// ─────────────────────────────────────────────
// server.js — Fully Fixed for Render + Vercel
// ─────────────────────────────────────────────

import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import morgan from "morgan";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import compression from "compression";
import cookieParser from "cookie-parser";
import path from "path";

import connectDB from "./config/db.js";
import validateEnv from "./config/validateEnv.js";

// Routes
import userRoutes from "./routes/userRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import foodRoutes from "./routes/foodRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import cartRoutes from "./routes/cartRoutes.js";

// Error handler
import { errorHandler } from "./middleware/errorMiddleware.js";

// ── 1. Load Environment ─────────────────────
dotenv.config();
validateEnv();

// ── 2. Connect Database ─────────────────────
connectDB();

// ── 3. Initialize Express ───────────────────
const app = express();

// IMPORTANT FOR RENDER
app.set("trust proxy", 1);

// ── 4. Security Middleware ──────────────────
app.use(
  helmet({
    crossOriginResourcePolicy: false,
  })
);

// ── 5. Allowed Origins ──────────────────────
const allowedOrigins = [
  process.env.CLIENT_URL,
  ...(process.env.ADDITIONAL_CLIENT_URLS || "").split(","),
  "http://localhost:5173",
]
  .map((origin) => origin?.trim())
  .filter(Boolean);

// ── 6. Origin Validator ─────────────────────
const isAllowedOrigin = (origin) => {
  // Allow server-to-server & Postman requests
  if (!origin) return true;

  // Exact matches
  if (allowedOrigins.includes(origin)) return true;

  // Allow Vercel preview deployments
  try {
    const { hostname } = new URL(origin);

    return (
      hostname === "clientfoodrush.vercel.app" ||
      (hostname.startsWith("clientfoodrush-") &&
        hostname.endsWith(".vercel.app"))
    );
  } catch {
    return false;
  }
};

// ── 7. CORS ─────────────────────────────────
app.use(
  cors({
    origin(origin, callback) {
      if (isAllowedOrigin(origin)) {
        callback(null, true);
      } else {
        callback(
          new Error(`CORS blocked origin: ${origin}`)
        );
      }
    },

    credentials: true,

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

// ── 8. Body Parser ──────────────────────────
app.use(compression());

app.use(
  express.json({
    limit: "10mb",
  })
);

app.use(
  express.urlencoded({
    extended: true,
  })
);

app.use(cookieParser());

// ── 9. Rate Limiting ────────────────────────
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message:
      "Too many requests, please try again later.",
  },
});

app.use(globalLimiter);

// Auth limiter
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: {
    message:
      "Too many auth attempts. Try again in 15 minutes.",
  },
});

app.use("/api/user/login", authLimiter);
app.use("/api/user/register", authLimiter);

// ── 10. Logging ─────────────────────────────
if (process.env.NODE_ENV !== "production") {
  app.use(morgan("dev"));
}

// ── 11. Static Uploads ──────────────────────
app.use(
  "/uploads",
  express.static(
    path.join(process.cwd(), "uploads")
  )
);

// ── 12. Health Check ────────────────────────
app.get("/api/v1/health", (req, res) => {
  res.json({
    success: true,
    status: "ok",
    uptime: Math.floor(process.uptime()),
    environment: process.env.NODE_ENV,
    timestamp: new Date().toISOString(),
  });
});

// ── 13. API Routes ──────────────────────────
app.use("/api/user", userRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/food", foodRoutes);
app.use("/api/order", orderRoutes);
app.use("/api/cart", cartRoutes);

// ── 14. Root Route ──────────────────────────
app.get("/", (req, res) => {
  res.json({
    success: true,
    message:
      "🔥 FoodRush API server is running",
  });
});

// ── 15. 404 Handler ─────────────────────────
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`,
  });
});

// ── 16. Global Error Handler ────────────────
app.use(errorHandler);

// ── 17. Start Server ───────────────────────
const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(
    `🚀 Server running on port ${PORT} (${process.env.NODE_ENV})`
  );
});

// ── 18. Graceful Shutdown ───────────────────
process.on("SIGTERM", () => {
  console.log(
    "SIGTERM received. Shutting down gracefully..."
  );

  server.close(() => {
    console.log("HTTP server closed.");
    process.exit(0);
  });
});

// ── 19. Unhandled Promise Rejections ────────
process.on("unhandledRejection", (err) => {
  console.error(
    "Unhandled Rejection:",
    err.message
  );

  process.exit(1);
});

// ── 20. Uncaught Exceptions ─────────────────
process.on("uncaughtException", (err) => {
  console.error(
    "Uncaught Exception:",
    err.message
  );

  process.exit(1);
});