// POST /api/order/create
import { NextRequest } from "next/server";
import { createOrderSchema } from "@/lib/validations";
import { getAuthUser } from "@/lib/authMiddleware";
import { createOrder } from "@/services/orderService";
import { successResponse, errorResponse } from "@/lib/apiResponse";
import { ZodError } from "zod";

export async function POST(request: NextRequest) {
  try {
    const user = getAuthUser(request);
    const body = await request.json();
    const { shippingAddress } = createOrderSchema.parse(body);

    const order = await createOrder(user.userId, shippingAddress);
    return successResponse(order, "Order placed successfully", 201);
  } catch (error) {
    if (error instanceof ZodError) {
      return errorResponse(error.issues[0].message, 400);
    }
    if (error instanceof Error) {
      return errorResponse(error.message, 400);
    }
    return errorResponse("Failed to create order", 500);
  }
}
