// DELETE /api/cart/remove
import { NextRequest } from "next/server";
import { removeFromCartSchema } from "@/lib/validations";
import { getAuthUser } from "@/lib/authMiddleware";
import { removeFromCart } from "@/services/cartService";
import { successResponse, errorResponse } from "@/lib/apiResponse";
import { ZodError } from "zod";

export async function DELETE(request: NextRequest) {
  try {
    const user = getAuthUser(request);
    const body = await request.json();
    const { productId } = removeFromCartSchema.parse(body);

    const cart = await removeFromCart(user.userId, productId);
    return successResponse(cart, "Item removed from cart");
  } catch (error) {
    if (error instanceof ZodError) {
      return errorResponse(error.issues[0].message, 400);
    }
    if (error instanceof Error) {
      return errorResponse(error.message, 400);
    }
    return errorResponse("Failed to remove from cart", 500);
  }
}
