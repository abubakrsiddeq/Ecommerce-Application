// ============================================================
// Global TypeScript Types
// ============================================================

export interface IUser {
  _id: string;
  name: string;
  email: string;
  password?: string;
  role: "admin" | "customer";
  createdAt: string;
}

export interface IProduct {
  _id: string;
  title: string;
  description: string;
  price: number;
  category: string;
  images: string[];
  stock: number;
  createdAt: string;
}

export interface ICartItem {
  productId: IProduct;
  quantity: number;
}

export interface ICart {
  _id: string;
  userId: string;
  items: ICartItem[];
}

export interface IOrderItem {
  productId: IProduct | string;
  quantity: number;
  price: number;
}

export interface IOrder {
  _id: string;
  userId: IUser | string;
  products: IOrderItem[];
  totalPrice: number;
  status: "Pending" | "Shipped" | "Delivered" | "Cancelled";
  shippingAddress: IShippingAddress;
  createdAt: string;
}

export interface IShippingAddress {
  fullName: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
  phone: string;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface JWTPayload {
  userId: string;
  email: string;
  role: "admin" | "customer";
  iat?: number;
  exp?: number;
}

export interface ProductFilters {
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  search?: string;
  page?: number;
  limit?: number;
}
