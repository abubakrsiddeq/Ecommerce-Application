// POST /api/products/upload - Upload product image to Cloudinary
import { NextRequest } from "next/server";
import { getAuthUser, requireAdmin } from "@/lib/authMiddleware";
import { uploadImage } from "@/lib/cloudinary";
import { successResponse, errorResponse } from "@/lib/apiResponse";

export async function POST(request: NextRequest) {
  try {
    const user = getAuthUser(request);
    requireAdmin(user);

    const body = await request.json();
    const { image } = body;

    if (!image) {
      return errorResponse("Image data is required", 400);
    }

    // image should be a base64 data URL or a URL
    const imageUrl = await uploadImage(image, "ecommerce/products");

    return successResponse({ url: imageUrl }, "Image uploaded successfully");
  } catch (error) {
    if (error instanceof Error) {
      return errorResponse(error.message, 400);
    }
    return errorResponse("Failed to upload image", 500);
  }
}
