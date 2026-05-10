import express from "express";
import {
    addToCart,
    getCart,
    removeFromCart,
    clearCart,
    updateCartItem
} from "../controllers/cartController.js";
import { protect } from "../middleware/authMiddleware.js";
const router = express.Router();
router.post("/add", protect, addToCart);
router.get("/", protect, getCart);
router.delete("/remove", protect, removeFromCart);
router.delete ("/clear", protect, clearCart);
router.patch("/update", protect, updateCartItem);
export default router;