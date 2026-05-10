// ─────────────────────────────────────────────
// services/cartService.js
// Cart-related business logic
// ─────────────────────────────────────────────
import Cart from "../models/cart.js";
import { AppError } from "../middleware/errorMiddleware.js";

class CartService {
  async addToCart(userId, foodId, quantity) {
    let cart = await Cart.findOne({ user: userId });

    if (!cart) {
      cart = await Cart.create({
        user: userId,
        items: [{ food: foodId, quantity }],
      });
      return cart;
    }

    const itemIndex = cart.items.findIndex(
      (item) => item.food.toString() === foodId.toString()
    );

    if (itemIndex > -1) {
      cart.items[itemIndex].quantity += quantity;
    } else {
      cart.items.push({ food: foodId, quantity });
    }

    await cart.save();
    return cart;
  }

  async getCart(userId) {
    const cart = await Cart.findOne({ user: userId }).populate("items.food");
    return cart || { items: [] };
  }

  async removeFromCart(userId, foodId) {
    if (!foodId) {
      throw new AppError("foodId is required", 400);
    }

    const cart = await Cart.findOne({ user: userId });
    if (!cart) {
      throw new AppError("Cart not found", 404);
    }

    const initialLength = cart.items.length;
    cart.items = cart.items.filter(
      (item) => item.food.toString() !== foodId.toString()
    );

    if (cart.items.length === initialLength) {
      throw new AppError("Item not found in cart", 404);
    }

    await cart.save();
    return cart;
  }

  async clearCart(userId) {
    await Cart.findOneAndDelete({ user: userId });
    return true;
  }

  async updateCartItem(userId, foodId, quantity) {
    if (!foodId) {
      throw new AppError("foodId is required", 400);
    }

    const cart = await Cart.findOne({ user: userId });
    if (!cart) {
      throw new AppError("Cart not found", 404);
    }

    const item = cart.items.find(
      (i) => i.food.toString() === foodId.toString()
    );

    if (!item) {
      throw new AppError("Item not found in cart", 404);
    }

    item.quantity = quantity;
    await cart.save();
    return cart;
  }
}

export default new CartService();
