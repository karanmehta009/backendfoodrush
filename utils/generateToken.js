// ─────────────────────────────────────────────
// utils/generateToken.js
// Production-ready cookie/token utilities
// ─────────────────────────────────────────────
import jwt from "jsonwebtoken";

// ── Generate Access Token ───────────────────
export const generateAccessToken = (userId) => {
  return jwt.sign(
    { id: userId },
    process.env.JWT_SECRET,
    { expiresIn: "15m" }
  );
};

// ── Generate Refresh Token ──────────────────
export const generateRefreshToken = (userId) => {
  return jwt.sign(
    { id: userId },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: "7d" }
  );
};

// ── Cookie Options ──────────────────────────
const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite:
    process.env.NODE_ENV === "production"
      ? "none"
      : "lax",
  path: "/",
};

// ── Set Tokens in Cookies ───────────────────
export const setTokenCookies = (res, userId) => {
  const accessToken = generateAccessToken(userId);
  const refreshToken = generateRefreshToken(userId);

  res.cookie("accessToken", accessToken, {
    ...cookieOptions,
    maxAge: 15 * 60 * 1000, // 15 min
  });

  res.cookie("refreshToken", refreshToken, {
    ...cookieOptions,
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });

  return {
    accessToken,
    refreshToken,
  };
};

// ── Clear Cookies ───────────────────────────
export const clearTokenCookies = (res) => {
  res.clearCookie("accessToken", {
    ...cookieOptions,
  });

  res.clearCookie("refreshToken", {
    ...cookieOptions,
  });
};