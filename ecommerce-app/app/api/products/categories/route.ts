// GET /api/products/categories
import { successResponse, errorResponse } from "@/lib/apiResponse";
import { getCategories } from "@/services/productService";

export async function GET() {
  try {
    const categories = await getCategories();
    return successResponse(categories);
  } catch {
    return errorResponse("Failed to fetch categories", 500);
  }
}
