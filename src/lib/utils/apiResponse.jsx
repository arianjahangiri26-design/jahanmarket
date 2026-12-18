// src/lib/apiResponse.js

import { NextResponse } from "next/server";

/**
 * Standard HTTP success response builder for Next.js App Router.
 * Supports payload data, pagination meta, and optional custom headers (e.g., cookies).
 *
 * @param {string} message - Human-readable success message
 * @param {any} [data=null] - Main response payload
 * @param {number} [status=200] - HTTP status code
 * @param {object|null} [meta=null] - Pagination or additional metadata
 * @param {HeadersInit} [headers={}] - Optional HTTP response headers
 * @returns {NextResponse}
 */
export function successResponse(
  message = "عملیات با موفقیت انجام شد",
  data = null,
  status = 200,
  meta = null,
  headers = {}
) {
  const body = {
    success: true,
    message,
    ...(data !== null && { data }),
    ...(meta !== null && { meta }),
  };

  return NextResponse.json(body, { status, headers });
}

/**
 * Standard HTTP error response builder.
 * Supports granular validation errors (e.g., Zod issues) and custom error codes.
 *
 * @param {string} message - Human-readable error description
 * @param {number} [status=400] - HTTP error status code
 * @param {any} [errors=null] - Detailed error payload or validation issues
 * @param {string|null} [errorCode=null] - Machine-readable internal error identifier
 * @param {HeadersInit} [headers={}] - Optional HTTP response headers
 * @returns {NextResponse}
 */
export function errorResponse(
  message = "خطایی رخ داده است",
  status = 400,
  errors = null,
  errorCode = null,
  headers = {}
) {
  const body = {
    success: false,
    message,
    ...(errorCode && { errorCode }),
    ...(errors !== null && { errors }),
  };

  return NextResponse.json(body, { status, headers });
}
