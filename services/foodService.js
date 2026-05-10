// ─────────────────────────────────────────────
// services/foodService.js
// Food-related business logic
// ─────────────────────────────────────────────
import Food from "../models/Food.js";
import { AppError } from "../middleware/errorMiddleware.js";

class FoodService {
  async addFood(data) {
    const food = await Food.create(data);
    return food;
  }

  async getFoods(query = {}) {
    const filter = {};
    if (query.category) {
      filter.category = query.category;
    }
    if (query.search) {
      filter.name = { $regex: query.search, $options: "i" };
    }

    const page = parseInt(query.page) || 1;
    const limit = parseInt(query.limit) || 20;
    const skip = (page - 1) * limit;

    const [foods, total] = await Promise.all([
      Food.find(filter)
        .populate("category")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Food.countDocuments(filter),
    ]);

    return {
      foods,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  async getFoodById(id) {
    const food = await Food.findById(id).populate("category");
    if (!food) {
      throw new AppError("Food item not found", 404);
    }
    return food;
  }

  async updateFood(id, data) {
    const food = await Food.findByIdAndUpdate(id, data, {
      new: true,
      runValidators: true,
    });
    if (!food) {
      throw new AppError("Food item not found", 404);
    }
    return food;
  }

  async deleteFood(id) {
    const food = await Food.findByIdAndDelete(id);
    if (!food) {
      throw new AppError("Food item not found", 404);
    }
    return food;
  }
}

export default new FoodService();
