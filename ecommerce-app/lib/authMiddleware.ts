// ============================================================
// API Route Auth Middleware
// Used inside API route handlers to verify JWT from cookies
// ============================================================

import { NextRequest } from "next/server";
import { verifyToken } from "@/lib/jwt";
import { JWTPayload } from "@/types";
import { errorResponse } from "@/lib/apiResponse";

/**
 * Extract and verify JWT from request cookies
 * Returns the decoded user payload or throws an error response
 */
export function getAuthUser(request: NextRequest): JWTPayload {
  const token = request.cookies.get("auth_token")?.value;

  if (!token) {
    throw new AuthError("Authentication required", 401);
  }

  try {
    return verifyToken(token);
  } catch {
    throw new AuthError("Invalid or expired token", 401);
  }
}

/**
 * Require admin role
 */
export function requireAdmin(user: JWTPayload): void {
  if (user.role !== "admin") {
    throw new AuthError("Admin access required", 403);
  }
}

/**
 * Custom auth error class for clean error handling
 */
export class AuthError extends Error {
  status: number;
  constructor(message: string, status: number = 401) {
    super(message);
    this.status = status;
    this.name = "AuthError";
  }
}

/**
 * Wrapper to handle auth errors in API routes
 */
export function withAuth(
  handler: (request: NextRequest, user: JWTPayload) => Promise<Response>,
  adminOnly: boolean = false
) {
  return async (request: NextRequest) => {
    try {
      const user = getAuthUser(request);
      if (adminOnly) requireAdmin(user);
      return await handler(request, user);
    } catch (error) {
      if (error instanceof AuthError) {
        return errorResponse(error.message, error.status);
      }
      return errorResponse("Internal server error", 500);
    }
  };
}
