// ============================================================
// Standardized API Response Helpers
// ============================================================

import { NextResponse } from "next/server";

export function successResponse<T>(
  data: T,
  message: string = "Success",
  status: number = 200
) {
  return NextResponse.json(
    { success: true, message, data },
    { status }
  );
}

export function errorResponse(
  message: string = "Internal Server Error",
  status: number = 500
) {
  return NextResponse.json(
    { success: false, error: message },
    { status }
  );
}

export function paginatedResponse<T>(
  data: T[],
  total: number,
  page: number,
  limit: number
) {
  return NextResponse.json({
    success: true,
    data,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  });
}
