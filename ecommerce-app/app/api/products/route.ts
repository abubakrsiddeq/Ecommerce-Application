// GET /api/products - List products with filters & pagination
// POST /api/products - Create product (admin only)
import { NextRequest } from "next/server";
import { productFilterSchema, createProductSchema } from "@/lib/validations";
import { getProducts, createProduct } from "@/services/productService";
import { getAuthUser, requireAdmin } from "@/lib/authMiddleware";
import { paginatedResponse, errorResponse, successResponse } from "@/lib/apiResponse";
import { ZodError } from "zod";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const filters = productFilterSchema.parse({
      search: searchParams.get("search") || undefined,
      category: searchParams.get("category") || undefined,
      minPrice: searchParams.get("minPrice") || undefined,
      maxPrice: searchParams.get("maxPrice") || undefined,
      page: searchParams.get("page") || undefined,
      limit: searchParams.get("limit") || undefined,
    });

    const { products, total, page, limit } = await getProducts(filters);
    return paginatedResponse(products, total, page, limit);
  } catch (error) {
    if (error instanceof ZodError) {
      return errorResponse(error.issues[0].message, 400);
    }
    return errorResponse("Failed to fetch products", 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = getAuthUser(request);
    requireAdmin(user);

    const body = await request.json();
    const validatedData = createProductSchema.parse(body);
    const product = await createProduct(validatedData);

    return successResponse(product, "Product created successfully", 201);
  } catch (error) {
    if (error instanceof ZodError) {
      return errorResponse(error.issues[0].message, 400);
    }
    if (error instanceof Error) {
      return errorResponse(error.message, error.message.includes("required") ? 403 : 400);
    }
    return errorResponse("Failed to create product", 500);
  }
}
