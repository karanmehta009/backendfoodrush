// ─────────────────────────────────────────────
// routes/foodRoutes.js — with validation
// ─────────────────────────────────────────────
import express from "express";
import {
  addFood,
  getFoods,
  getFoodById,
  updateFood,
  deleteFood,
} from "../controllers/foodController.js";
import { protect, isAdmin } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validate.js";
import { addFoodRules, updateFoodRules } from "../validators/foodValidator.js";
import upload from "../utils/upload.js";

const router = express.Router();

// Public routes
router.get("/", getFoods);
router.get("/:id", getFoodById);

// Admin routes
router.post("/add", protect, isAdmin, upload.single("image"), addFoodRules, validate, addFood);
router.put("/:id", protect, isAdmin, upload.single("image"), updateFoodRules, validate, updateFood);
router.delete("/:id", protect, isAdmin, deleteFood);

export default router;