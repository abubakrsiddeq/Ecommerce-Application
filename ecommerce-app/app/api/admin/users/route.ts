// GET /api/admin/users (admin only)
import { NextRequest } from "next/server";
import { getAuthUser, requireAdmin } from "@/lib/authMiddleware";
import { successResponse, errorResponse } from "@/lib/apiResponse";
import connectDB from "@/lib/db";
import User from "@/models/User";

export async function GET(request: NextRequest) {
  try {
    const user = getAuthUser(request);
    requireAdmin(user);

    await connectDB();

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      User.find().select("-password").sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      User.countDocuments(),
    ]);

    return successResponse({ users, total, page, limit });
  } catch (error) {
    if (error instanceof Error) {
      return errorResponse(error.message, 403);
    }
    return errorResponse("Failed to fetch users", 500);
  }
}
