// ─────────────────────────────────────────────
// routes/orderRoutes.js
// Fix: BE-10 — cancel route uses `protect` only (no admin required)
// Fix: BE-11 — consolidated imports
// Added: validation on all endpoints
// ─────────────────────────────────────────────
import express from "express";
import {
  createOrder,
  createOrderFromCart,
  getUserOrders,
  getAllOrders,
  updateOrderStatus,
  cancelOrder,
} from "../controllers/orderController.js";
import { protect, isAdmin } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validate.js";
import {
  createOrderRules,
  updateStatusRules,
  cancelOrderRules,
} from "../validators/orderValidator.js";

const router = express.Router();

// ── User routes ─────────────────────────────
router.post("/create", protect, createOrderRules, validate, createOrder);
router.post("/create-from-cart", protect, createOrderFromCart);
router.get("/my-orders", protect, getUserOrders);

// ✅ BE-10 FIX: Only `protect` — no admin middleware.
// The controller itself checks: is user the owner OR is admin
router.put("/cancel/:id", protect, cancelOrderRules, validate, cancelOrder);

// ── Admin routes ────────────────────────────
router.get("/all", protect, isAdmin, getAllOrders);
router.put(
  "/status/:id",
  protect,
  isAdmin,
  updateStatusRules,
  validate,
  updateOrderStatus
);

export default router;
