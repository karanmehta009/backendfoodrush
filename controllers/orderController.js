// ─────────────────────────────────────────────
// controllers/orderController.js
// Fixes: BE-09 (server-side totalPrice), BE-10 (user cancel)
// ─────────────────────────────────────────────
import Cart from "../models/cart.js";
import Order from "../models/Order.js";
import Food from "../models/Food.js";
import { asyncHandler, AppError } from "../middleware/errorMiddleware.js";

// ── Valid status transitions ────────────────
const VALID_TRANSITIONS = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["preparing", "cancelled"],
  preparing: ["out_for_delivery", "cancelled"],
  out_for_delivery: ["delivered"],
  delivered: [],
  cancelled: [],
};

// ────────────── CREATE ORDER (manual) ──────────────
// ✅ BE-09: totalPrice is ALWAYS computed on the server
export const createOrder = asyncHandler(async (req, res) => {
  const { foods, address, paymentMethod, notes } = req.body;

  if (!foods || foods.length === 0) {
    throw new AppError("At least one food item is required", 400);
  }

  // Fetch actual prices from DB — never trust client
  const foodIds = foods.map((f) => f.food);
  const foodDocs = await Food.find({ _id: { $in: foodIds } });

  if (foodDocs.length !== foodIds.length) {
    throw new AppError("One or more food items were not found", 404);
  }

  // Build items and compute price server-side
  const priceMap = {};
  foodDocs.forEach((f) => {
    priceMap[f._id.toString()] = f.price;
  });

  let totalPrice = 0;
  const orderFoods = foods.map((item) => {
    const price = priceMap[item.food];
    if (!price) throw new AppError(`Food item ${item.food} not found`, 404);

    totalPrice += price * item.quantity;
    return { food: item.food, quantity: item.quantity, priceAtOrder: price };
  });

  const order = await Order.create({
    user: req.user._id,
    foods: orderFoods,
    totalPrice, // ← computed on server
    address: address || "",
    paymentMethod: paymentMethod || "cod",
    notes: notes || "",
  });

  res.status(201).json({
    success: true,
    message: "Order placed successfully",
    order,
  });
});

// ────────────── CREATE ORDER FROM CART ──────────────
export const createOrderFromCart = asyncHandler(async (req, res) => {
  const { address, paymentMethod, notes } = req.body;

  const cart = await Cart.findOne({ user: req.user._id }).populate(
    "items.food"
  );

  if (!cart || cart.items.length === 0) {
    throw new AppError("Cart is empty", 400);
  }

  // Filter out deleted/null foods
  const validItems = cart.items.filter((item) => item.food);
  if (validItems.length === 0) {
    throw new AppError("Cart contains only invalid/deleted items", 400);
  }

  // ✅ BE-09: Calculate total from DB food prices
  let totalPrice = 0;
  const orderFoods = validItems.map((item) => {
    const price = item.food.price || 0;
    totalPrice += price * item.quantity;
    return {
      food: item.food._id,
      quantity: item.quantity,
      priceAtOrder: price,
    };
  });

  // Create order
  const order = await Order.create({
    user: req.user._id,
    foods: orderFoods,
    totalPrice,
    address: address || "",
    paymentMethod: paymentMethod || "cod",
    notes: notes || "",
  });

  // Clear cart after successful order
  await Cart.findOneAndDelete({ user: req.user._id });

  res.status(201).json({
    success: true,
    message: "Order placed successfully",
    order,
  });
});

// ────────────── GET USER ORDERS ──────────────
export const getUserOrders = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  const [orders, total] = await Promise.all([
    Order.find({ user: req.user._id })
      .populate("foods.food")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Order.countDocuments({ user: req.user._id }),
  ]);

  res.json({
    success: true,
    orders,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  });
});

// ────────────── GET ALL ORDERS (ADMIN) ──────────────
export const getAllOrders = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const skip = (page - 1) * limit;
  const status = req.query.status; // optional filter

  const query = status ? { status } : {};

  const [orders, total] = await Promise.all([
    Order.find(query)
      .populate("foods.food")
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Order.countDocuments(query),
  ]);

  res.json({
    success: true,
    orders,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
});

// ────────────── UPDATE ORDER STATUS (ADMIN) ──────────────
export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;

  const order = await Order.findById(req.params.id);
  if (!order) throw new AppError("Order not found", 404);

  // Validate status transition
  const allowedNext = VALID_TRANSITIONS[order.status] || [];
  if (!allowedNext.includes(status)) {
    throw new AppError(
      `Cannot change status from '${order.status}' to '${status}'`,
      400
    );
  }

  order.status = status;
  await order.save();

  res.json({ success: true, message: "Order status updated", order });
});

// ────────────── CANCEL ORDER ──────────────
// ✅ BE-10: Both users (own orders) AND admins can cancel
export const cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw new AppError("Order not found", 404);

  const isOwner = order.user.toString() === req.user._id.toString();
  const isAdmin = req.user.role === "admin";

  // Only order owner or admin can cancel
  if (!isOwner && !isAdmin) {
    throw new AppError("You are not allowed to cancel this order", 403);
  }

  // Users can only cancel orders in certain states
  if (["delivered", "cancelled", "out_for_delivery"].includes(order.status)) {
    throw new AppError(
      `Cannot cancel an order that is '${order.status}'`,
      400
    );
  }

  order.status = "cancelled";
  await order.save();

  res.json({ success: true, message: "Order cancelled successfully", order });
});