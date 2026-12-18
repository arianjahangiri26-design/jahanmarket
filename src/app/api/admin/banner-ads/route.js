import mongoose from "mongoose";
import Banner from "@/models/BannerAds";
import connectToDatabase from "@/lib/database/db";
import { successResponse, errorResponse } from "@/lib/utils/apiResponse";
import { createBannerAdsSchema } from "@/lib/validators/admin/bannerAdes/bannerAds.validation";
import {
  removeUploadFile,
  saveBannerImage,
} from "@/lib/upload-manager/server/uploadFileHelperServer";

// Enforce dynamic server execution
export const dynamic = "force-dynamic";

// Full Node.js runtime for file upload and DB connectivity
export const runtime = "nodejs";

/**
 * GET /api/admin/banners
 * Fetch list of banners with optional filtering by position, category, and status
 */
export async function GET(req) {
  try {
    await connectToDatabase();

    const { searchParams } = new URL(req.url);
    const position = searchParams.get("position");
    const category = searchParams.get("category");
    const isActive = searchParams.get("isActive");

    const filter = {};

    if (position && position.trim()) {
      filter.position = position.trim();
    }

    if (category && mongoose.isValidObjectId(category)) {
      filter.category = new mongoose.Types.ObjectId(category);
    }

    if (isActive !== null && isActive !== undefined && isActive !== "") {
      filter.isActive = isActive === "true";
    }

    const banners = await Banner.find(filter)
      .populate("category", "title name slug")
      .sort({ order: 1, createdAt: -1 })
      .lean();

    return successResponse("لیست بنرها با موفقیت دریافت شد.", banners, 200);
  } catch (error) {
    console.error("GET BANNERS LIST ERROR:", error);
    return errorResponse(
      "خطای سرور در دریافت لیست بنرها.",
      500,
      process.env.NODE_ENV === "development" ? error.message : undefined
    );
  }
}

/**
 * POST /api/admin/banners
 * Create and upload a new banner advertisement with desktop and optional mobile image
 */
export async function POST(req) {
  let uploadedDesktop = null;
  let uploadedMobile = null;

  try {
    let formData;
    try {
      formData = await req.formData();
    } catch {
      return errorResponse("فرمت داده ارسالی باید FormData باشد.", 400);
    }

    const rawData = {
      title: formData.get("title"),
      description: formData.get("description") || "",
      link: formData.get("link") || "",
      order: formData.get("order") ? Number(formData.get("order")) : 0,
      position: formData.get("position"),
      category: formData.get("category") || null,
      startsAt: formData.get("startsAt") || null,
      endsAt: formData.get("endsAt") || null,
      isActive: formData.get("isActive"),
    };

    // Schema validation using Zod
    const validation = createBannerAdsSchema.safeParse(rawData);
    if (!validation.success) {
      const errorDetails = validation.error.flatten().fieldErrors;
      return errorResponse("اطلاعات فرم نامعتبر است.", 422, errorDetails);
    }

    const desktopFile = formData.get("desktopImage");
    const mobileFile = formData.get("mobileImage");

    // Enforce required desktop image
    if (!desktopFile || typeof desktopFile !== "object" || desktopFile.size === 0) {
      return errorResponse("ارسال تصویر دسکتاپ اجباری است.", 400);
    }

    // Save image files
    try {
      uploadedDesktop = await saveBannerImage(desktopFile);
      if (mobileFile && typeof mobileFile === "object" && mobileFile.size > 0) {
        uploadedMobile = await saveBannerImage(mobileFile);
      }
    } catch (uploadErr) {
      if (uploadedDesktop) await removeUploadFile(uploadedDesktop);
      return errorResponse(
        uploadErr.message || "خطا در ذخیره‌سازی فایل تصاویر.",
        uploadErr.status || 400
      );
    }

    await connectToDatabase();

    const payload = {
      ...validation.data,
      desktopImage: uploadedDesktop,
      mobileImage: uploadedMobile || "",
    };

    // Reset category if not in a category context
    if (payload.position !== "category-page") {
      payload.category = null;
    }

    const banner = await Banner.create(payload);

    return successResponse("بنر با موفقیت ایجاد و ذخیره شد.", banner, 201);
  } catch (error) {
    console.error("CREATE BANNER ERROR:", error);

    // Rollback uploaded files if DB insertion fails
    await Promise.allSettled([
      uploadedDesktop ? removeUploadFile(uploadedDesktop) : null,
      uploadedMobile ? removeUploadFile(uploadedMobile) : null,
    ]);

    return errorResponse(
      "خطای سرور در ایجاد بنر جدید.",
      500,
      process.env.NODE_ENV === "development" ? error.message : undefined
    );
  }
}
