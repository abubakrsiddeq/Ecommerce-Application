// PUT /api/order/status (admin only)
import { NextRequest } from "next/server";
import { updateOrderStatusSchema } from "@/lib/validations";
import { getAuthUser, requireAdmin } from "@/lib/authMiddleware";
import { updateOrderStatus } from "@/services/orderService";
import { successResponse, errorResponse } from "@/lib/apiResponse";
import { ZodError } from "zod";

export async function PUT(request: NextRequest) {
  try {
    const user = getAuthUser(request);
    requireAdmin(user);

    const body = await request.json();
    const { orderId, status } = updateOrderStatusSchema.parse(body);

    const order = await updateOrderStatus(orderId, status);
    return successResponse(order, "Order status updated");
  } catch (error) {
    if (error instanceof ZodError) {
      return errorResponse(error.issues[0].message, 400);
    }
    if (error instanceof Error) {
      return errorResponse(error.message, 400);
    }
    return errorResponse("Failed to update order status", 500);
  }
}
