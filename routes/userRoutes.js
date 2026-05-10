// ─────────────────────────────────────────────
// routes/userRoutes.js (user routes)
// Added: validation, logout, refresh, profile update
// ─────────────────────────────────────────────
import express from "express";
import {
  registerUser,
  loginUser,
  logoutUser,
  refreshToken,
  getProfile,
  updateProfile,
  getAllUsers,
  deleteUser,
  updateUserRole,
} from "../controllers/userController.js";
import { protect, isAdmin } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validate.js";
import {
  registerRules,
  loginRules,
  updateRoleRules,
} from "../validators/userValidator.js";

const router = express.Router();

// ── Public routes ───────────────────────────
router.post("/register", registerRules, validate, registerUser);
router.post("/login", loginRules, validate, loginUser);
router.post("/logout", logoutUser);
router.post("/refresh-token", refreshToken);

// ── Protected user routes ───────────────────
router.get("/profile", protect, getProfile);
router.put("/profile", protect, updateProfile);

// ── Admin routes ────────────────────────────
router.get("/", protect, isAdmin, getAllUsers);
router.delete("/:id", protect, isAdmin, deleteUser);
router.put("/:id/role", protect, isAdmin, updateRoleRules, validate, updateUserRole);

export default router;
