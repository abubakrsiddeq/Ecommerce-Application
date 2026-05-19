// ============================================================
// Cart Service - Business Logic for Cart Operations
// ============================================================

import connectDB from "@/lib/db";
import Cart from "@/models/Cart";
import Product from "@/models/Product";

export async function getCart(userId: string) {
  await connectDB();

  const cart = await Cart.findOne({ userId })
    .populate("items.productId", "title price images stock")
    .lean();

  return cart || { userId, items: [] };
}

export async function addToCart(
  userId: string,
  productId: string,
  quantity: number
) {
  await connectDB();

  // Verify product exists and has enough stock
  const product = await Product.findById(productId);
  if (!product) throw new Error("Product not found");
  if (product.stock < quantity) {
    throw new Error(`Only ${product.stock} items available in stock`);
  }

  let cart = await Cart.findOne({ userId });

  if (!cart) {
    // Create new cart
    cart = await Cart.create({
      userId,
      items: [{ productId, quantity }],
    });
  } else {
    // Check if product already in cart
    const existingItemIndex = cart.items.findIndex(
      (item) => item.productId.toString() === productId
    );

    if (existingItemIndex > -1) {
      // Update quantity
      const newQuantity = cart.items[existingItemIndex].quantity + quantity;
      if (product.stock < newQuantity) {
        throw new Error(`Only ${product.stock} items available in stock`);
      }
      cart.items[existingItemIndex].quantity = newQuantity;
    } else {
      // Add new item
      cart.items.push({ productId: productId as never, quantity });
    }

    await cart.save();
  }

  // Return populated cart
  return getCart(userId);
}

export async function updateCartItem(
  userId: string,
  productId: string,
  quantity: number
) {
  await connectDB();

  const cart = await Cart.findOne({ userId });
  if (!cart) throw new Error("Cart not found");

  if (quantity === 0) {
    // Remove item
    cart.items = cart.items.filter(
      (item) => item.productId.toString() !== productId
    );
  } else {
    // Verify stock
    const product = await Product.findById(productId);
    if (!product) throw new Error("Product not found");
    if (product.stock < quantity) {
      throw new Error(`Only ${product.stock} items available in stock`);
    }

    const itemIndex = cart.items.findIndex(
      (item) => item.productId.toString() === productId
    );

    if (itemIndex === -1) throw new Error("Item not found in cart");
    cart.items[itemIndex].quantity = quantity;
  }

  await cart.save();
  return getCart(userId);
}

export async function removeFromCart(userId: string, productId: string) {
  await connectDB();

  const cart = await Cart.findOne({ userId });
  if (!cart) throw new Error("Cart not found");

  cart.items = cart.items.filter(
    (item) => item.productId.toString() !== productId
  );

  await cart.save();
  return getCart(userId);
}

export async function clearCart(userId: string) {
  await connectDB();
  await Cart.findOneAndUpdate({ userId }, { items: [] });
}
