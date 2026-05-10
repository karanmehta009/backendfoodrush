// ─────────────────────────────────────────────
// controllers/categoryController.js
// Refactored to use categoryService
// ─────────────────────────────────────────────
import categoryService from "../services/categoryService.js";
import { asyncHandler } from "../middleware/errorMiddleware.js";

// Add category (admin)
export const addCategory = asyncHandler(async (req, res) => {
  const category = await categoryService.addCategory(req.body);
  res.status(201).json({
    success: true,
    message: "Category created successfully",
    category,
  });
});

// Get all categories
export const getCategories = asyncHandler(async (req, res) => {
  const categories = await categoryService.getCategories();
  res.json({ success: true, categories });
});

// Delete category
export const deleteCategory = asyncHandler(async (req, res) => {
  await categoryService.deleteCategory(req.params.id);
  res.json({ success: true, message: "Category deleted" });
});