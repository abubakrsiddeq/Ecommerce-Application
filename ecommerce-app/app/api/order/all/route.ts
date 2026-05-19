// GET /api/order/all (admin only)
import { NextRequest } from "next/server";
import { getAuthUser, requireAdmin } from "@/lib/authMiddleware";
import { getAllOrders } from "@/services/orderService";
import { paginatedResponse, errorResponse } from "@/lib/apiResponse";

export async function GET(request: NextRequest) {
  try {
    const user = getAuthUser(request);
    requireAdmin(user);

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");

    const { orders, total } = await getAllOrders(page, limit);
    return paginatedResponse(orders, total, page, limit);
  } catch (error) {
    if (error instanceof Error) {
      return errorResponse(error.message, 403);
    }
    return errorResponse("Failed to fetch orders", 500);
  }
}
