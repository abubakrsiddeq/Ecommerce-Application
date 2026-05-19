// PUT /api/cart/update
import { NextRequest } from "next/server";
import { updateCartSchema } from "@/lib/validations";
import { getAuthUser } from "@/lib/authMiddleware";
import { updateCartItem } from "@/services/cartService";
import { successResponse, errorResponse } from "@/lib/apiResponse";
import { ZodError } from "zod";

export async function PUT(request: NextRequest) {
  try {
    const user = getAuthUser(request);
    const body = await request.json();
    const { productId, quantity } = updateCartSchema.parse(body);

    const cart = await updateCartItem(user.userId, productId, quantity);
    return successResponse(cart, "Cart updated");
  } catch (error) {
    if (error instanceof ZodError) {
      return errorResponse(error.issues[0].message, 400);
    }
    if (error instanceof Error) {
      return errorResponse(error.message, 400);
    }
    return errorResponse("Failed to update cart", 500);
  }
}
