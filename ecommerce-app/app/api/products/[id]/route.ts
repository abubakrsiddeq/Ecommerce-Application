// GET /api/products/:id
// PUT /api/products/:id (admin)
// DELETE /api/products/:id (admin)
import { NextRequest } from "next/server";
import { updateProductSchema } from "@/lib/validations";
import { getProductById, updateProduct, deleteProduct } from "@/services/productService";
import { getAuthUser, requireAdmin } from "@/lib/authMiddleware";
import { successResponse, errorResponse } from "@/lib/apiResponse";
import { ZodError } from "zod";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const product = await getProductById(id);
    return successResponse(product);
  } catch (error) {
    if (error instanceof Error) {
      return errorResponse(error.message, 404);
    }
    return errorResponse("Failed to fetch product", 500);
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = getAuthUser(request);
    requireAdmin(user);

    const { id } = await params;
    const body = await request.json();
    const validatedData = updateProductSchema.parse(body);
    const product = await updateProduct(id, validatedData);

    return successResponse(product, "Product updated successfully");
  } catch (error) {
    if (error instanceof ZodError) {
      return errorResponse(error.issues[0].message, 400);
    }
    if (error instanceof Error) {
      return errorResponse(error.message, 400);
    }
    return errorResponse("Failed to update product", 500);
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = getAuthUser(request);
    requireAdmin(user);

    const { id } = await params;
    await deleteProduct(id);

    return successResponse(null, "Product deleted successfully");
  } catch (error) {
    if (error instanceof Error) {
      return errorResponse(error.message, 400);
    }
    return errorResponse("Failed to delete product", 500);
  }
}
