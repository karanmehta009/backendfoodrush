// ─────────────────────────────────────────────
// middleware/authMiddleware.js
// Consolidated auth + admin middleware (SEC-09 fix)
// Supports both httpOnly cookie AND Bearer token (SEC-08)
// ─────────────────────────────────────────────
import jwt from "jsonwebtoken";
import User from "../models/user.js";

// ── Extract token from cookie OR Authorization header ──
function extractToken(req) {
  // 1. Check Authorization header first (most explicit from SPA)
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith("Bearer ")) {
    console.log("Auth: Token found in Authorization header");
    return authHeader.split(" ")[1];
  }

  // 2. Fall back to httpOnly cookie
  if (req.cookies?.accessToken) {
    console.log("Auth: Token found in cookies");
    return req.cookies.accessToken;
  }

  console.log("Auth: No token found in cookies or header");
  return null;
}

// ── Protect — verify JWT, attach user to req ──
export const protect = async (req, res, next) => {
  const path = req.originalUrl;
  try {
    const token = extractToken(req);

    if (!token) {
      console.log(`[AUTH] 401 - No token at ${path}`);
      return res.status(401).json({
        success: false,
        message: "Not authorized — no token provided",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      console.log(`[AUTH] 401 - User ${decoded.id} not found at ${path}`);
      return res.status(401).json({
        success: false,
        message: "User no longer exists",
      });
    }

    req.user = user;
    next();
  } catch (error) {
    console.log(`[AUTH] 401 - ${error.message} at ${path}`);
    const message =
      error.name === "TokenExpiredError"
        ? "Token expired — please log in again"
        : "Invalid token — authorization denied";

    return res.status(401).json({ success: false, message });
  }
};

// ── isAdmin — must be called AFTER protect ──
export const isAdmin = (req, res, next) => {
  if (!req.user) {
    console.log("Auth: isAdmin failed - req.user missing");
    return res
      .status(401)
      .json({ success: false, message: "Not authenticated" });
  }

  if (req.user.role !== "admin") {
    console.log(`Auth: isAdmin failed - user ${req.user.email} is ${req.user.role}`);
    return res
      .status(403)
      .json({ success: false, message: "Access denied — admin only" });
  }

  console.log(`Auth: isAdmin passed for ${req.user.email}`);
  next();
};