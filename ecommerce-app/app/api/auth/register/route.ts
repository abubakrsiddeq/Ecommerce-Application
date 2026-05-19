// POST /api/auth/register
import { NextRequest } from "next/server";
import { registerSchema } from "@/lib/validations";
import { registerUser } from "@/services/authService";
import { successResponse, errorResponse } from "@/lib/apiResponse";
import { ZodError } from "zod";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate input
    const validatedData = registerSchema.parse(body);

    // Register user
    const { token, user } = await registerUser(validatedData);

    // Set HTTP-only cookie
    const response = successResponse(
      { user },
      "Registration successful",
      201
    );

    response.cookies.set("auth_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60, // 7 days
      path: "/",
    });

    return response;
  } catch (error) {
    if (error instanceof ZodError) {
      return errorResponse(error.issues[0].message, 400);
    }
    if (error instanceof Error) {
      return errorResponse(error.message, 400);
    }
    return errorResponse("Registration failed", 500);
  }
}
