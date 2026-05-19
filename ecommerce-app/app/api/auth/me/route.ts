// GET /api/auth/me - Get current user
import { NextRequest } from "next/server";
import { getAuthUser } from "@/lib/authMiddleware";
import { successResponse, errorResponse } from "@/lib/apiResponse";
import connectDB from "@/lib/db";
import User from "@/models/User";

export async function GET(request: NextRequest) {
  try {
    const authUser = getAuthUser(request);
    await connectDB();

    const user = await User.findById(authUser.userId).lean();
    if (!user) return errorResponse("User not found", 404);

    return successResponse({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
    });
  } catch (error) {
    if (error instanceof Error) {
      return errorResponse(error.message, 401);
    }
    return errorResponse("Failed to get user", 500);
  }
}
