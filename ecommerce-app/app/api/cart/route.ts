// GET /api/cart - Get user's cart
import { NextRequest } from "next/server";
import { getAuthUser } from "@/lib/authMiddleware";
import { getCart } from "@/services/cartService";
import { successResponse, errorResponse } from "@/lib/apiResponse";

export async function GET(request: NextRequest) {
  try {
    const user = getAuthUser(request);
    const cart = await getCart(user.userId);
    return successResponse(cart);
  } catch (error) {
    if (error instanceof Error) {
      return errorResponse(error.message, 401);
    }
    return errorResponse("Failed to fetch cart", 500);
  }
}
