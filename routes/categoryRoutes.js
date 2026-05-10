// ─────────────────────────────────────────────
// routes/categoryRoutes.js — with validation
// ─────────────────────────────────────────────
import express from "express";
import {
  addCategory,
  getCategories,
  deleteCategory,
} from "../controllers/categoryController.js";
import { protect, isAdmin } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validate.js";
import { categoryRules } from "../validators/foodValidator.js";

const router = express.Router();

// Public — get all categories
router.get("/", getCategories);

// Admin — add/delete
router.post("/add", protect, isAdmin, categoryRules, validate, addCategory);
router.delete("/:id", protect, isAdmin, deleteCategory);

export default router;
