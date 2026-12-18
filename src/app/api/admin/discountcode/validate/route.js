import { getServerSession } from "next-auth";

import connectToDatabase from "@/lib/database/db";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { errorResponse, successResponse } from "@/lib/utils/apiResponse";
import Cart from "@/models/cart";
import DiscountCode from "@/models/discountcode";

// Enforce dynamic execution and Node.js runtime for transactional API routes
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/cart/apply-discount
 * Validates, checks constraints, and applies a discount code to the authenticated user's cart.
 *
 * @param {Request} req - Incoming HTTP request containing { code: string }
 * @returns {Promise<NextResponse>} JSON response indicating status and discount details
 */
export async function POST(req) {
  try {
    await connectToDatabase();

    // 1. Authenticate user session
    const session = await getServerSession(authOptions);
    const userId = session?.user?.id || session?.user?._id;

    if (!userId) {
      return errorResponse({
        message: "برای اعمال کد تخفیف ابتدا باید وارد حساب کاربری خود شوید",
        status: 401,
      });
    }

    // 2. Validate request payload
    const body = await req.json().catch(() => ({}));
    const rawCode = body?.code;

    if (!rawCode || typeof rawCode !== "string" || !rawCode.trim()) {
      return errorResponse({
        message: "لطفاً کد تخفیف را وارد کنید",
        status: 400,
      });
    }

    const normalizedCode = rawCode.trim().toUpperCase();

    // 3. Find active discount code
    const discount = await DiscountCode.findOne({
      code: normalizedCode,
      isActive: true,
    });

    if (!discount) {
      return errorResponse({
        message: "کد تخفیف وارد شده صحیح نمی‌باشد یا غیرفعال شده است",
        status: 404,
      });
    }

    // 4. Verify discount expiration and validity period
    const now = new Date();
    if (discount.startDate && now < new Date(discount.startDate)) {
      return errorResponse({
        message: "زمان استفاده از این کد تخفیف هنوز شروع نشده است",
        status: 400,
      });
    }

    if (discount.endDate && now > new Date(discount.endDate)) {
      return errorResponse({
        message: "کد تخفیف وارد شده منقضی شده است",
        status: 400,
      });
    }

    // 5. Fetch user cart with populated product data
    const userCart = await Cart.findOne({ user: userId }).populate("items.product");

    if (!userCart || !userCart.items || userCart.items.length === 0) {
      return errorResponse({
        message: "سبد خرید شما خالی است",
        status: 400,
      });
    }

    // 6. Check category restriction if applicable
    if (discount.category) {
      const targetCategoryId = String(discount.category);
      const isEligibleCategory = userCart.items.some((item) => {
        const itemCatId = item.product?.category?.toString();
        return itemCatId === targetCategoryId;
      });

      if (!isEligibleCategory) {
        return errorResponse({
          message: "کد وارد شده مربوط به محصولات موجود در سبد خرید شما نمی‌شود",
          status: 400,
        });
      }
    }

    // 7. Calculate total price (using salePrice if active, otherwise regular price)
    const totalPrice = userCart.items.reduce((sum, item) => {
      const unitPrice = item.product?.salePrice || item.product?.price || 0;
      return sum + unitPrice * (item.quantity || 1);
    }, 0);

    if (totalPrice <= 0) {
      return errorResponse({
        message: "مبلغ سبد خرید معتبر نمی‌باشد",
        status: 400,
      });
    }

    // 8. Calculate discount deduction amount
    let discountAmount = 0;
    if (typeof discount.value === "number") {
      // Percentage deduction
      discountAmount = Math.round((totalPrice * discount.value) / 100);
    } else if (typeof discount.amount === "number") {
      // Fixed flat amount deduction
      discountAmount = Math.min(discount.amount, totalPrice);
    }

    // Ensure discount does not exceed cart total
    discountAmount = Math.min(discountAmount, totalPrice);

    // 9. Persist applied discount to user's cart document
    userCart.discountPrice = discountAmount;
    userCart.discountCode = discount.code;
    await userCart.save();

    return successResponse({
      message: "کد تخفیف با موفقیت روی سبد خرید اعمال شد",
      data: {
        discountCode: discount.code,
        discountPercentage: discount.value || 0,
        discountPrice: discountAmount,
        originalPrice: totalPrice,
        finalPrice: Math.max(0, totalPrice - discountAmount),
      },
      status: 200,
    });
  } catch (error) {
    console.error("Apply Discount Error:", error);
    return errorResponse({
      message: "خطای سرور در اعمال کد تخفیف",
      error: error.message,
      status: 500,
    });
  }
}
