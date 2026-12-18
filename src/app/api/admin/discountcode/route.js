import mongoose from "mongoose";
import { ZodError } from "zod";

import connectToDatabase from "@/lib/database/db";
import { errorResponse, successResponse } from "@/lib/utils/apiResponse";
import { createDiscountSchema } from "@/lib/validators/admin/discounts/discount.validation";
import DiscountCode from "@/models/discountcode";
import Category from "@/models/Category";

// Force Node.js runtime and dynamic execution for route handler
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /api/admin/discounts
 * Fetches all discount codes ordered by latest creation date.
 * 
 * @returns {Promise<NextResponse>} JSON response with discount list
 */
export async function GET() {
  try {
    await connectToDatabase();

    const discounts = await DiscountCode.find()
      .populate("category", "_id name")
      .sort({ createdAt: -1 })
      .lean();

    return successResponse({
      data: discounts,
      message: "Discounts fetched successfully",
      status: 200,
    });
  } catch (error) {
    console.error("GET Discounts Error:", error);
    return errorResponse({
      message: "خطا در دریافت لیست کدهای تخفیف",
      error: error.message,
      status: 500,
    });
  }
}

/**
 * POST /api/admin/discounts
 * Validates input, ensures unique code and valid category, and persists new discount.
 * 
 * @param {Request} req - Incoming HTTP request with JSON body
 * @returns {Promise<NextResponse>} JSON response with created discount
 */
export async function POST(req) {
  try {
    await connectToDatabase();
    const body = await req.json();

    // 1. Validate payload against Zod schema
    const validatedData = createDiscountSchema.parse(body);

    // Normalize discount code to uppercase/trimmed
    const normalizedCode = validatedData.code.trim().toUpperCase();

    // 2. Check for code uniqueness
    const codeExists = await DiscountCode.exists({ code: normalizedCode });
    if (codeExists) {
      return errorResponse({
        message: "کد تخفیف وارد شده قبلاً ایجاد شده است",
        status: 400,
      });
    }

    // 3. Verify category existence if linked to a specific category
    if (validatedData.category) {
      if (!mongoose.isValidObjectId(validatedData.category)) {
        return errorResponse({
          message: "شناسه دسته‌بندی نامعتبر است",
          status: 400,
        });
      }

      const categoryExists = await Category.exists({ _id: validatedData.category });
      if (!categoryExists) {
        return errorResponse({
          message: "دسته‌بندی مورد نظر یافت نشد",
          status: 404,
        });
      }
    }

    // 4. Create and persist new discount code
    const newDiscount = await DiscountCode.create({
      ...validatedData,
      code: normalizedCode,
    });

    return successResponse({
      data: newDiscount,
      message: "کد تخفیف با موفقیت ساخته شد",
      status: 201,
    });
  } catch (error) {
    console.error("POST Discount Error:", error);

    if (error instanceof ZodError) {
      return errorResponse({
        message: error.errors[0]?.message || "داده‌های ورودی نامعتبر است",
        error: error.flatten().fieldErrors,
        status: 400,
      });
    }

    return errorResponse({
      message: "خطای سرور در ساخت کد تخفیف",
      error: error.message,
      status: 500,
    });
  }
}
