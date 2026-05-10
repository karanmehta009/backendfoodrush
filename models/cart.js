// ─────────────────────────────────────────────
// models/cart.js — Fixed ref + required type
// Fixes: BE-02 (ref "user" → "User"), BE-03 (required: "true" → true)
// ─────────────────────────────────────────────
import mongoose from "mongoose";

const cartSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // ← BE-02 FIX: was "user" (lowercase)
      required: true,
      index: true,
    },
    items: [
      {
        food: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Food",
          required: true, // ← BE-03 FIX: was "true" (string)
        },
        quantity: {
          type: Number,
          default: 1,
          min: 1,
          max: 50,
        },
      },
    ],
  },
  { timestamps: true }
);

export default mongoose.model("Cart", cartSchema);
