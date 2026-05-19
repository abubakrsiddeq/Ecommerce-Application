// POST /api/cart/add
import { NextRequest } from "next/server";
import { addToCartSchema } from "@/lib/validations";
import { getAuthUser } from "@/lib/authMiddleware";
import { addToCart } from "@/services/cartService";
import { successResponse, errorResponse } from "@/lib/apiResponse";
import { ZodError } from "zod";

export async function POST(request: NextRequest) {
  try {
    const user = getAuthUser(request);
    const body = await request.json();
    const { productId, quantity } = addToCartSchema.parse(body);

    const cart = await addToCart(user.userId, productId, quantity);
    return successResponse(cart, "Item added to cart");
  } catch (error) {
    if (error instanceof ZodError) {
      return errorResponse(error.issues[0].message, 400);
    }
    if (error instanceof Error) {
      return errorResponse(error.message, 400);
    }
    return errorResponse("Failed to add to cart", 500);
  }
}
