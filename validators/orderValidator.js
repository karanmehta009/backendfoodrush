// ─────────────────────────────────────────────
// validators/orderValidator.js
// Input validation rules for order routes
// ─────────────────────────────────────────────
import { body, param } from "express-validator";

export const createOrderRules = [
  body("foods")
    .isArray({ min: 1 })
    .withMessage("At least one food item is required"),

  body("foods.*.food")
    .notEmpty()
    .withMessage("Food ID is required")
    .isMongoId()
    .withMessage("Invalid food ID"),

  body("foods.*.quantity")
    .isInt({ min: 1, max: 50 })
    .withMessage("Quantity must be between 1 and 50"),

  // ── BLOCK client-sent totalPrice (BE-09) ──
  body("totalPrice")
    .not()
    .exists()
    .withMessage("totalPrice is computed server-side"),
];

export const updateStatusRules = [
  param("id").isMongoId().withMessage("Invalid order ID"),

  body("status")
    .notEmpty()
    .withMessage("Status is required")
    .isIn(["pending", "confirmed", "preparing", "out_for_delivery", "delivered", "cancelled"])
    .withMessage("Invalid order status"),
];

export const cancelOrderRules = [
  param("id").isMongoId().withMessage("Invalid order ID"),
];
