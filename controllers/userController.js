// ─────────────────────────────────────────────
// controllers/userController.js
// Fixed for Vercel + Render auth persistence
// ─────────────────────────────────────────────
import User from "../models/user.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import {
  setTokenCookies,
  clearTokenCookies,
  generateAccessToken,
} from "../utils/generateToken.js";

import {
  asyncHandler,
  AppError,
} from "../middleware/errorMiddleware.js";

// ── Helper ──────────────────────────────────
const sanitizeUser = (user) => {
  const obj = user.toObject ? user.toObject() : { ...user };

  delete obj.password;
  delete obj.__v;

  return obj;
};

// ────────────── REGISTER USER ──────────────
export const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const userExists = await User.findOne({ email });

  if (userExists) {
    throw new AppError(
      "User already exists with this email",
      400
    );
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  const user = await User.create({
    name,
    email,
    password: hashedPassword,
    role: "user",
  });

  res.status(201).json({
    success: true,
    message: "Account created successfully",
    user: sanitizeUser(user),
  });
});

// ────────────── LOGIN USER ──────────────
export const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });

  if (!user) {
    throw new AppError(
      "Invalid email or password",
      401
    );
  }

  const isMatch = await bcrypt.compare(
    password,
    user.password
  );

  if (!isMatch) {
    throw new AppError(
      "Invalid email or password",
      401
    );
  }

  // Set secure cookies
  const { accessToken } = setTokenCookies(
    res,
    user._id
  );

  res.json({
    success: true,
    message: "Login successful",
    token: accessToken,
    user: sanitizeUser(user),
  });
});

// ────────────── LOGOUT USER ──────────────
export const logoutUser = asyncHandler(async (req, res) => {
  clearTokenCookies(res);

  res.json({
    success: true,
    message: "Logged out successfully",
  });
});

// ────────────── REFRESH TOKEN ──────────────
export const refreshToken = asyncHandler(async (req, res) => {
  const token = req.cookies?.refreshToken;

  if (!token) {
    throw new AppError(
      "No refresh token provided",
      401
    );
  }

  let decoded;

  try {
    decoded = jwt.verify(
      token,
      process.env.JWT_REFRESH_SECRET
    );
  } catch (error) {
    throw new AppError(
      "Invalid refresh token",
      401
    );
  }

  const user = await User.findById(decoded.id);

  if (!user) {
    throw new AppError("User not found", 401);
  }

  // Generate new access token
  const accessToken = generateAccessToken(
    user._id
  );

  // Reset access token cookie
  res.cookie("accessToken", accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite:
      process.env.NODE_ENV === "production"
        ? "none"
        : "lax",
    path: "/",
    maxAge: 15 * 60 * 1000,
  });

  res.json({
    success: true,
    token: accessToken,
  });
});

// ────────────── GET PROFILE ──────────────
export const getProfile = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    user: sanitizeUser(req.user),
  });
});

// ────────────── UPDATE PROFILE ──────────────
export const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone, address } = req.body;

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { name, phone, address },
    {
      new: true,
      runValidators: true,
    }
  ).select("-password");

  if (!user) {
    throw new AppError("User not found", 404);
  }

  res.json({
    success: true,
    message: "Profile updated",
    user: sanitizeUser(user),
  });
});

// ────────────── GET ALL USERS ──────────────
export const getAllUsers = asyncHandler(async (req, res) => {
  const users = await User.find().select("-password");

  res.json({
    success: true,
    users,
  });
});

// ────────────── DELETE USER ──────────────
export const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    throw new AppError("User not found", 404);
  }

  if (
    user._id.toString() ===
    req.user._id.toString()
  ) {
    throw new AppError(
      "You cannot delete yourself",
      400
    );
  }

  await user.deleteOne();

  res.json({
    success: true,
    message: "User deleted successfully",
  });
});

// ────────────── UPDATE USER ROLE ──────────────
export const updateUserRole = asyncHandler(async (req, res) => {
  const { role } = req.body;

  const user = await User.findByIdAndUpdate(
    req.params.id,
    { role },
    { new: true }
  ).select("-password");

  if (!user) {
    throw new AppError("User not found", 404);
  }

  res.json({
    success: true,
    message: "Role updated successfully",
    user: sanitizeUser(user),
  });
});