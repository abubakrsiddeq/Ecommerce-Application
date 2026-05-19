// ============================================================
// Cart Store - Zustand Global State for Cart
// ============================================================

import { create } from "zustand";
import { ICart, ICartItem } from "@/types";
import axios from "axios";

interface CartState {
  cart: ICart | null;
  isLoading: boolean;
  itemCount: number;

  // Actions
  fetchCart: () => Promise<void>;
  addToCart: (productId: string, quantity: number) => Promise<void>;
  updateItem: (productId: string, quantity: number) => Promise<void>;
  removeItem: (productId: string) => Promise<void>;
  clearCartState: () => void;
}

function calculateItemCount(items: ICartItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

export const useCartStore = create<CartState>((set) => ({
  cart: null,
  isLoading: false,
  itemCount: 0,

  fetchCart: async () => {
    set({ isLoading: true });
    try {
      const { data } = await axios.get("/api/cart");
      const cart = data.data;
      set({
        cart,
        itemCount: calculateItemCount(cart?.items || []),
        isLoading: false,
      });
    } catch {
      set({ isLoading: false });
    }
  },

  addToCart: async (productId, quantity) => {
    set({ isLoading: true });
    try {
      const { data } = await axios.post("/api/cart/add", {
        productId,
        quantity,
      });
      const cart = data.data;
      set({
        cart,
        itemCount: calculateItemCount(cart?.items || []),
        isLoading: false,
      });
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  updateItem: async (productId, quantity) => {
    set({ isLoading: true });
    try {
      const { data } = await axios.put("/api/cart/update", {
        productId,
        quantity,
      });
      const cart = data.data;
      set({
        cart,
        itemCount: calculateItemCount(cart?.items || []),
        isLoading: false,
      });
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  removeItem: async (productId) => {
    set({ isLoading: true });
    try {
      const { data } = await axios.delete("/api/cart/remove", {
        data: { productId },
      });
      const cart = data.data;
      set({
        cart,
        itemCount: calculateItemCount(cart?.items || []),
        isLoading: false,
      });
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  clearCartState: () => set({ cart: null, itemCount: 0 }),
}));
