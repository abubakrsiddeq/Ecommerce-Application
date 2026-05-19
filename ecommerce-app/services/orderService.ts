// ============================================================
// Order Service - Business Logic for Orders
// ============================================================

import mongoose from "mongoose";
import connectDB from "@/lib/db";
import Order from "@/models/Order";
import Cart from "@/models/Cart";
import Product from "@/models/Product";
import { IShippingAddress } from "@/types";

export async function createOrder(
  userId: string,
  shippingAddress: IShippingAddress
) {
  await connectDB();

  // Get user's cart with populated products
  const cart = await Cart.findOne({ userId }).populate(
    "items.productId",
    "title price stock"
  );

  if (!cart || cart.items.length === 0) {
    throw new Error("Cart is empty");
  }

  // Validate stock and calculate total
  let totalPrice = 0;
  const orderProducts = [];

  for (const item of cart.items) {
    const product = item.productId as unknown as {
      _id: mongoose.Types.ObjectId;
      title: string;
      price: number;
      stock: number;
    };

    if (product.stock < item.quantity) {
      throw new Error(
        `Insufficient stock for "${product.title}". Available: ${product.stock}`
      );
    }

    const itemTotal = product.price * item.quantity;
    totalPrice += itemTotal;

    orderProducts.push({
      productId: product._id,
      quantity: item.quantity,
      price: product.price,
    });
  }

  // Create order
  const order = await Order.create({
    userId,
    products: orderProducts,
    totalPrice,
    shippingAddress,
    status: "Pending",
  });

  // Deduct stock for each product
  for (const item of cart.items) {
    const product = item.productId as unknown as { _id: mongoose.Types.ObjectId };
    await Product.findByIdAndUpdate(product._id, {
      $inc: { stock: -item.quantity },
    });
  }

  // Clear cart after order
  await Cart.findOneAndUpdate({ userId }, { items: [] });

  return order;
}

export async function getUserOrders(userId: string) {
  await connectDB();

  const orders = await Order.find({ userId })
    .populate("products.productId", "title images price")
    .sort({ createdAt: -1 })
    .lean();

  return orders;
}

export async function getAllOrders(page: number = 1, limit: number = 20) {
  await connectDB();

  const skip = (page - 1) * limit;

  const [orders, total] = await Promise.all([
    Order.find()
      .populate("userId", "name email")
      .populate("products.productId", "title images price")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Order.countDocuments(),
  ]);

  return { orders, total, page, limit };
}

export async function updateOrderStatus(
  orderId: string,
  status: "Pending" | "Shipped" | "Delivered" | "Cancelled"
) {
  await connectDB();

  const order = await Order.findByIdAndUpdate(
    orderId,
    { status },
    { new: true, runValidators: true }
  );

  if (!order) throw new Error("Order not found");
  return order;
}

export async function getOrderById(orderId: string, userId?: string) {
  await connectDB();

  const query: Record<string, string> = { _id: orderId };
  if (userId) query.userId = userId;

  const order = await Order.findOne(query)
    .populate("products.productId", "title images price")
    .lean();

  if (!order) throw new Error("Order not found");
  return order;
}
