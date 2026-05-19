// GET /api/order/my-orders
import { NextRequest } from "next/server";
import { getAuthUser } from "@/lib/authMiddleware";
import { getUserOrders } from "@/services/orderService";
import { successResponse, errorResponse } from "@/lib/apiResponse";

export async function GET(request: NextRequest) {
  try {
    const user = getAuthUser(request);
    const orders = await getUserOrders(user.userId);
    return successResponse(orders);
  } catch (error) {
    if (error instanceof Error) {
      return errorResponse(error.message, 401);
    }
    return errorResponse("Failed to fetch orders", 500);
  }
}
