// ─────────────────────────────────────────────
// validators/foodValidator.js
// Input validation rules for food routes
// ─────────────────────────────────────────────
import { body, param } from "express-validator";

export const addFoodRules = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Food name is required")
    .isLength({ min: 2, max: 100 })
    .withMessage("Name must be 2–100 characters")
    .escape(),

  body("price")
    .notEmpty()
    .withMessage("Price is required")
    .isFloat({ min: 1, max: 100000 })
    .withMessage("Price must be between ₹1 and ₹1,00,000"),

  body("category")
    .notEmpty()
    .withMessage("Category is required")
    .isMongoId()
    .withMessage("Invalid category ID"),

  body("image").optional().isURL().withMessage("Image must be a valid URL"),
];

export const updateFoodRules = [
  param("id").isMongoId().withMessage("Invalid food ID"),

  body("name")
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage("Name must be 2–100 characters")
    .escape(),

  body("price")
    .optional()
    .isFloat({ min: 1, max: 100000 })
    .withMessage("Price must be between ₹1 and ₹1,00,000"),

  body("category").optional().isMongoId().withMessage("Invalid category ID"),
];

export const categoryRules = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Category name is required")
    .isLength({ min: 2, max: 50 })
    .withMessage("Name must be 2–50 characters")
    .escape(),
];
