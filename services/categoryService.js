// ─────────────────────────────────────────────
// services/categoryService.js
// Category-related business logic
// ─────────────────────────────────────────────
import Category from "../models/Category.js";
import { AppError } from "../middleware/errorMiddleware.js";

class CategoryService {
  async addCategory(data) {
    const exists = await Category.findOne({ name: data.name });
    if (exists) {
      throw new AppError("Category already exists", 400);
    }
    const category = await Category.create(data);
    return category;
  }

  async getCategories() {
    const categories = await Category.find().sort({ createdAt: -1 });
    return categories;
  }

  async deleteCategory(id) {
    const category = await Category.findByIdAndDelete(id);
    if (!category) {
      throw new AppError("Category not found", 404);
    }
    return category;
  }
}

export default new CategoryService();
