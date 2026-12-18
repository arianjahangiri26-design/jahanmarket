import mongoose from "mongoose";
import { ZodError } from "zod";

import connectToDatabase from "@/lib/database/db";
import { errorResponse, successResponse } from "@/lib/utils/apiResponse";
import { updateDiscountSchema } from "@/lib/validators/admin/discounts/discount.validation";
import DiscountCode from "@/models/discountcode";
import Category from "@/models/Category";

// Force Node.js runtime and dynamic execution for route handler
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /api/admin/discounts/[id]
 * Retrieves full details for a single discount code.
 * 
 * @param {Request} _req - Incoming HTTP request (unused)
 * @param {Object} context - Route context
 * @param {Promise<{ id: string }>} context.params - Async route params (Next.js 15+)
 * @returns {Promise<NextResponse>} JSON response with discount details
 */
export async function GET(_req, { params }) {
  try {
    await connectToDatabase();
    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return errorResponse({
        message: "شناسه کد تخفیف نامعتبر است",
        status: 400,
      });
    }

    const discount = await DiscountCode.findById(id)
      .populate("category", "_id name")
      .lean();

    if (!discount) {
      return errorResponse({
        message: "کد تخفیف یافت نشد",
        status: 404,
      });
    }

    return successResponse({
      data: discount,
      message: "اطلاعات کد تخفیف با موفقیت دریافت شد",
      status: 200,
    });
  } catch (error) {
    console.error("GET Discount Details Error:", error);
    return errorResponse({
      message: "خطا در دریافت اطلاعات کد تخفیف",
      error: error.message,
      status: 500,
    });
  }
}

/**
 * PUT /api/admin/discounts/[id]
 * Updates an existing discount code with conflict checks.
 * 
 * @param {Request} req - Incoming HTTP request with JSON body
 * @param {Object} context - Route context
 * @param {Promise<{ id: string }>} context.params - Async route params (Next.js 15+)
 * @returns {Promise<NextResponse>} JSON response with updated discount
 */
export async function PUT(req, { params }) {
  try {
    await connectToDatabase();
    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return errorResponse({
        message: "شناسه کد تخفیف نامعتبر است",
        status: 400,
      });
    }

    const body = await req.json();

    // 1. Validate payload with Zod
    const validatedData = updateDiscountSchema.parse(body);

    // 2. Ensure targeted discount exists
    const discount = await DiscountCode.findById(id);
    if (!discount) {
      return errorResponse({
        message: "کد تخفیف یافت نشد",
        status: 404,
      });
    }

    // 3. Check for code conflict if changed
    if (validatedData.code) {
      const normalizedCode = validatedData.code.trim().toUpperCase();
      const codeConflict = await DiscountCode.exists({
        code: normalizedCode,
        _id: { $ne: id },
      });

      if (codeConflict) {
        return errorResponse({
          message: "کد تخفیف جدید با یک کد دیگر همخوانی دارد",
          status: 409,
        });
      }
      validatedData.code = normalizedCode;
    }

    // 4. Verify category if provided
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

    // 5. Update discount record
    const updatedDiscount = await DiscountCode.findByIdAndUpdate(
      id,
      { $set: validatedData },
      { new: true, runValidators: true }
    )
      .populate("category", "_id name")
      .lean();

    return successResponse({
      data: updatedDiscount,
      message: "کد تخفیف با موفقیت ویرایش شد",
      status: 200,
    });
  } catch (error) {
    console.error("PUT Discount Error:", error);

    if (error instanceof ZodError) {
      return errorResponse({
        message: error.errors[0]?.message || "داده‌های ورودی نامعتبر است",
        error: error.flatten().fieldErrors,
        status: 400,
      });
    }

    return errorResponse({
      message: "خطای سرور در ویرایش کد تخفیف",
      error: error.message,
      status: 500,
    });
  }
}

/**
 * DELETE /api/admin/discounts/[id]
 * Deletes a discount code permanently.
 * 
 * @param {Request} _req - Incoming HTTP request (unused)
 * @param {Object} context - Route context
 * @param {Promise<{ id: string }>} context.params - Async route params (Next.js 15+)
 * @returns {Promise<NextResponse>} JSON response with deletion status
 */
export async function DELETE(_req, { params }) {
  try {
    await connectToDatabase();
    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return errorResponse({
        message: "شناسه کد تخفیف نامعتبر است",
        status: 400,
      });
    }

    const deletedDiscount = await DiscountCode.findByIdAndDelete(id);
    if (!deletedDiscount) {
      return errorResponse({
        message: "کد تخفیف پیدا نشد",
        status: 404,
      });
    }

    return successResponse({
      message: "کد تخفیف با موفقیت حذف شد",
      status: 200,
    });
  } catch (error) {
    console.error("DELETE Discount Error:", error);
    return errorResponse({
      message: "خطا در حذف کد تخفیف",
      error: error.message,
      status: 500,
    });
  }
}
