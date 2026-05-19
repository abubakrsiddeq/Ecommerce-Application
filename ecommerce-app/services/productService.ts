// ============================================================
// Product Service - Business Logic for Products
// ============================================================

import connectDB from "@/lib/db";
import Product from "@/models/Product";
import { CreateProductInput, UpdateProductInput, ProductFilterInput } from "@/lib/validations";

export async function getProducts(filters: ProductFilterInput) {
  await connectDB();

  const { search, category, minPrice, maxPrice, page = 1, limit = 12 } = filters;

  // Build query
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const query: Record<string, any> = {};

  if (search) {
    query.$text = { $search: search };
  }

  if (category) {
    query.category = { $regex: category, $options: "i" };
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    query.price = {};
    if (minPrice !== undefined) query.price.$gte = minPrice;
    if (maxPrice !== undefined) query.price.$lte = maxPrice;
  }

  const skip = (page - 1) * limit;

  const [products, total] = await Promise.all([
    Product.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Product.countDocuments(query),
  ]);

  return { products, total, page, limit };
}

export async function getProductById(id: string) {
  await connectDB();
  const product = await Product.findById(id).lean();
  if (!product) throw new Error("Product not found");
  return product;
}

export async function createProduct(data: CreateProductInput) {
  await connectDB();
  const product = await Product.create(data);
  return product;
}

export async function updateProduct(id: string, data: UpdateProductInput) {
  await connectDB();
  const product = await Product.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true,
  });
  if (!product) throw new Error("Product not found");
  return product;
}

export async function deleteProduct(id: string) {
  await connectDB();
  const product = await Product.findByIdAndDelete(id);
  if (!product) throw new Error("Product not found");
  return product;
}

export async function getCategories(): Promise<string[]> {
  await connectDB();
  const categories = await Product.distinct("category");
  return categories;
}
