"use client";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useCartStore } from "@/context/cartStore";
import { useAuthStore } from "@/context/authStore";
import { ICartItem } from "@/types";
import toast from "react-hot-toast";
import { PageLoader } from "@/components/ui/LoadingSpinner";

export default function CartPage() {
  const { cart, isLoading, fetchCart, updateItem, removeItem } = useCartStore();
  const { isAuthenticated } = useAuthStore();

  useEffect(() => {
    if (isAuthenticated) fetchCart();
  }, [isAuthenticated, fetchCart]);

  const handleQuantityChange = async (productId: string, quantity: number) => {
    try {
      await updateItem(productId, quantity);
      if (quantity === 0) toast.success("Item removed from cart");
    } catch {
      toast.error("Failed to update cart");
    }
  };

  const handleRemove = async (productId: string) => {
    try {
      await removeItem(productId);
      toast.success("Item removed from cart");
    } catch {
      toast.error("Failed to remove item");
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">🛒</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Your cart is waiting</h2>
          <p className="text-gray-500 mb-6">Sign in to view your cart and checkout</p>
          <Link href="/login" className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-semibold hover:bg-indigo-700 transition-colors">
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  if (isLoading) return <PageLoader />;

  const items = cart?.items || [];
  const subtotal = items.reduce((sum, item: ICartItem) => {
    const product = item.productId as { price: number };
    return sum + (product?.price || 0) * item.quantity;
  }, 0);

  if (items.length === 0) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">🛒</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Your cart is empty</h2>
          <p className="text-gray-500 mb-6">Add some products to get started</p>
          <Link href="/products" className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-semibold hover:bg-indigo-700 transition-colors">
            Browse Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Shopping Cart</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          {items.map((item: ICartItem) => {
            const product = item.productId as {
              _id: string;
              title: string;
              price: number;
              images: string[];
              stock: number;
            };

            const imageUrl = product?.images?.[0] ||
              `https://placehold.co/200x200/e2e8f0/94a3b8?text=Product`;

            return (
              <div
                key={product?._id}
                className="bg-white rounded-2xl border border-gray-100 p-4 flex gap-4"
              >
                {/* Image */}
                <div className="relative w-24 h-24 flex-shrink-0 rounded-xl overflow-hidden bg-gray-50">
                  <Image
                    src={imageUrl}
                    alt={product?.title || "Product"}
                    fill
                    className="object-cover"
                    sizes="96px"
                  />
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <Link
                    href={`/products/${product?._id}`}
                    className="font-semibold text-gray-900 hover:text-indigo-600 line-clamp-2 text-sm"
                  >
                    {product?.title}
                  </Link>
                  <p className="text-indigo-600 font-bold mt-1">
                    ${product?.price?.toFixed(2)}
                  </p>

                  <div className="flex items-center justify-between mt-3">
                    {/* Quantity Controls */}
                    <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
                      <button
                        onClick={() => handleQuantityChange(product?._id, item.quantity - 1)}
                        className="px-3 py-1 text-gray-600 hover:bg-gray-50 transition-colors text-sm"
                        aria-label="Decrease quantity"
                      >
                        −
                      </button>
                      <span className="px-3 py-1 text-sm font-medium text-gray-900 min-w-[2rem] text-center">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => handleQuantityChange(product?._id, item.quantity + 1)}
                        disabled={item.quantity >= (product?.stock || 0)}
                        className="px-3 py-1 text-gray-600 hover:bg-gray-50 disabled:opacity-40 transition-colors text-sm"
                        aria-label="Increase quantity"
                      >
                        +
                      </button>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="font-bold text-gray-900 text-sm">
                        ${((product?.price || 0) * item.quantity).toFixed(2)}
                      </span>
                      <button
                        onClick={() => handleRemove(product?._id)}
                        className="text-red-400 hover:text-red-600 transition-colors"
                        aria-label="Remove item"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl border border-gray-100 p-6 sticky top-24">
            <h2 className="text-lg font-bold text-gray-900 mb-6">Order Summary</h2>

            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-sm text-gray-600">
                <span>Subtotal ({items.length} items)</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-600">
                <span>Shipping</span>
                <span className="text-green-600">
                  {subtotal >= 50 ? "Free" : "$9.99"}
                </span>
              </div>
              {subtotal < 50 && (
                <p className="text-xs text-gray-500 bg-amber-50 px-3 py-2 rounded-lg">
                  Add ${(50 - subtotal).toFixed(2)} more for free shipping
                </p>
              )}
              <div className="border-t border-gray-100 pt-3 flex justify-between font-bold text-gray-900">
                <span>Total</span>
                <span>${(subtotal + (subtotal >= 50 ? 0 : 9.99)).toFixed(2)}</span>
              </div>
            </div>

            <Link
              href="/checkout"
              className="block w-full bg-indigo-600 text-white text-center font-semibold py-4 rounded-xl hover:bg-indigo-700 transition-colors"
            >
              Proceed to Checkout
            </Link>

            <Link
              href="/products"
              className="block w-full text-center text-indigo-600 font-medium py-3 mt-3 hover:underline text-sm"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
