// ─────────────────────────────────────────────
// controllers/foodController.js
// Refactored to use foodService
// ─────────────────────────────────────────────
import foodService from "../services/foodService.js";
import { asyncHandler } from "../middleware/errorMiddleware.js";

// ADD FOOD
export const addFood = asyncHandler(async (req, res) => {
  const { name, price, category, image } = req.body;

  let imageUrl = "";

  // If file uploaded → use uploaded image
  if (req.file) {
    imageUrl = `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`;
  } else if (image) {
    // If only image URL given → use URL
    imageUrl = image;
  }

  const food = await foodService.addFood({
    name,
    price,
    category,
    image: imageUrl,
  });

  res.status(201).json({
    success: true,
    message: "Food Added Successfully",
    food,
  });
});

// GET ALL FOODS (with pagination & filtering)
export const getFoods = asyncHandler(async (req, res) => {
  const data = await foodService.getFoods(req.query);
  res.json({ success: true, ...data });
});

// GET SINGLE FOOD
export const getFoodById = asyncHandler(async (req, res) => {
  const food = await foodService.getFoodById(req.params.id);
  res.json({ success: true, food });
});

// UPDATE FOOD
export const updateFood = asyncHandler(async (req, res) => {
  const { image } = req.body;
  let updateData = { ...req.body };

  if (req.file) {
    updateData.image = `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`;
  } else if (image) {
    updateData.image = image;
  }

  const food = await foodService.updateFood(req.params.id, updateData);

  res.json({ success: true, message: "Food updated", food });
});

// DELETE FOOD
export const deleteFood = asyncHandler(async (req, res) => {
  await foodService.deleteFood(req.params.id);
  res.json({ success: true, message: "Food deleted" });
});