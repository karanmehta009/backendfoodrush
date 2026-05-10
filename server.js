// ─────────────────────────────────────────────
// server.js — Express Application Entry Point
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
import userRoutes from "./routes/useRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import foodRoutes from "./routes/foodRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import cartRoutes from "./routes/cartRoutes.js";

// Error handler
import { errorHandler } from "./middleware/errorMiddleware.js";

// ── 1. Load & validate environment ──────────────────
dotenv.config();
validateEnv();

// ── 2. Connect to MongoDB ───────────────────────────
connectDB();

// ── 3. Initialize Express ───────────────────────────
const app = express();

// ── 4. Security middleware ──────────────────────────
app.use(helmet());

const allowedOrigins = [
  process.env.CLIENT_URL,
  ...(process.env.ADDITIONAL_CLIENT_URLS || "").split(","),
  "http://localhost:5173",
].map((origin) => origin?.trim()).filter(Boolean);

const isAllowedOrigin = (origin) => {
  if (!origin) return true;
  if (allowedOrigins.includes(origin)) return true;

  try {
    const { hostname } = new URL(origin);
    return hostname === "clientfoodrush.vercel.app"
      || (hostname.startsWith("clientfoodrush-") && hostname.endsWith(".vercel.app"));
  } catch {
    return false;
  }
};

// ── 5. CORS — strict whitelist (SEC-07) ─────────────
app.use(
  cors({
    origin(origin, callback) {
      if (isAllowedOrigin(origin)) {
        callback(null, true);
        return;
      }
      callback(new Error(`CORS blocked origin: ${origin}`));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// ── 6. Rate limiting ────────────────────────────────
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many requests, please try again later." },
});
app.use(globalLimiter);

// Auth-specific stricter limiter
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { message: "Too many auth attempts. Try again in 15 minutes." },
});
app.use("/api/user/login", authLimiter);
app.use("/api/user/register", authLimiter);

// ── 7. Body parsing + compression ───────────────────
app.use(compression());
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// ── 8. Logging — dev only ───────────────────────────
if (process.env.NODE_ENV !== "production") {
  app.use(morgan("dev"));
}

// ── 9. Static files ─────────────────────────────────
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

// ── 10. Health check ─────────────────────────────────
app.get("/api/v1/health", (req, res) => {
  res.json({
    status: "ok",
    uptime: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
  });
});

// ── 11. API Routes ──────────────────────────────────
app.use("/api/user", userRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/food", foodRoutes);
app.use("/api/order", orderRoutes);
app.use("/api/cart", cartRoutes);

// ── 12. Root test route ─────────────────────────────
app.get("/", (req, res) => {
  res.json({ message: "FoodRush API server is running 🔥" });
});

// ── 13. 404 handler ─────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ message: `Route ${req.originalUrl} not found` });
});

// ── 14. Global error handler (MUST be last) ─────────
app.use(errorHandler);

// ── 15. Start server ────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT} (${process.env.NODE_ENV})`);
});

// ── 16. Graceful shutdown ───────────────────────────
process.on("SIGTERM", () => {
  console.log("SIGTERM received. Shutting down gracefully...");
  process.exit(0);
});

process.on("unhandledRejection", (err) => {
  console.error("Unhandled Rejection:", err.message);
  process.exit(1);
});
