// ─────────────────────────────────────────────
// controllers/cartController.js
// Refactored to use cartService
// ─────────────────────────────────────────────
import cartService from "../services/cartService.js";
import { asyncHandler } from "../middleware/errorMiddleware.js";

// ADD TO CART
export const addToCart = asyncHandler(async (req, res) => {
  const { foodId, quantity } = req.body;
  const cart = await cartService.addToCart(req.user._id, foodId, quantity);

  res.json({
    success: true,
    message: "Item added to cart",
    cart,
  });
});

// GET CART
export const getCart = asyncHandler(async (req, res) => {
  const cart = await cartService.getCart(req.user._id);
  res.json({ success: true, cart });
});

// REMOVE FROM CART
export const removeFromCart = asyncHandler(async (req, res) => {
  const { foodId } = req.body;
  const cart = await cartService.removeFromCart(req.user._id, foodId);

  res.json({
    success: true,
    message: "Item removed successfully",
    cart,
  });
});

// CLEAR CART
export const clearCart = asyncHandler(async (req, res) => {
  await cartService.clearCart(req.user._id);
  res.json({ success: true, message: "Cart cleared" });
});

// UPDATE CART ITEM QUANTITY
export const updateCartItem = asyncHandler(async (req, res) => {
  const { foodId, quantity } = req.body;
  const cart = await cartService.updateCartItem(req.user._id, foodId, quantity);

  res.json({ success: true, message: "Cart updated", cart });
});