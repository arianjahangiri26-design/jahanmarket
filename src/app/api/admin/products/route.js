import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";

import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import Category from "@/models/Category";
import Product from "@/models/product";
import { productSchema } from "@/lib/validators/admin/product/product.schema";
import { removeUploadFile, saveBannerImage } from "@/lib/upload-manager/server/uploadFileHelperServer";
import connectToDatabase from "@/lib/database/db";

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 100;

function jsonError(message, status = 400) {
  return NextResponse.json({ success: false, error: message }, { status });
}

async function requireAdmin() {
  const session = await getServerSession(authOptions);
  if (session?.user?.role === "admin") {
    return session;
  }
  return null;
}

function parseJsonField(formData, key, fallback) {
  const value = formData.get(key);
  if (value === null || value === "") return fallback;
  try {
    return JSON.parse(String(value));
  } catch {
    return fallback;
  }
}

function getFormString(formData, key, fallback = "") {
  const value = formData.get(key);
  return value === null ? fallback : String(value).trim();
}

export async function POST(request) {
  const rollbackImages = [];

  try {
    // ۱. بررسی احراز هویت و دسترسی ادمین از طریق سشن
    const session = await requireAdmin();
    if (!session) {
      return jsonError("دسترسی غیرمجاز", 401);
    }

    const userId = session.user?.id || session.user?._id;
    if (!userId) {
      return jsonError("شناسه کاربر در سشن یافت نشد", 401);
    }

    await connectToDatabase();
    const formData = await request.formData();

    // ۲. استخراج داده‌ها
    const rawData = {
      name: getFormString(formData, "name"),
      slug: getFormString(formData, "slug"),
      price: Number(formData.get("price")),
      salePrice: formData.get("salePrice") ? Number(formData.get("salePrice")) : null,
      stock: Number(formData.get("stock")),
      category: getFormString(formData, "category"),
      description: getFormString(formData, "description"),
      summary: getFormString(formData, "summary"),
      brand: getFormString(formData, "brand"),
      sku: getFormString(formData, "sku"),
      isActive: getFormString(formData, "isActive", "true") === "true",
      seo: parseJsonField(formData, "seo", {}),
      features: parseJsonField(formData, "features", []),
    };

    // ۳. اعتبارسنجی با Schema
    const validation = productSchema.safeParse(rawData);
    if (!validation.success) {
      const issue = validation.error.issues[0];
      return jsonError(issue ? `${issue.path.join(".")}: ${issue.message}` : "داده‌های ورودی نامعتبر است", 400);
    }

    // ۴. بررسی وجود دسته‌بندی
    const categoryExists = await Category.exists({ _id: rawData.category });
    if (!categoryExists) {
      return jsonError("دسته‌بندی یافت نشد", 404);
    }

    // ۵. ساخت اسلاگ یکتا
    let slug = rawData.slug || rawData.name.toLowerCase().replace(/[^a-z0-9آ-ی]/g, "-").replace(/-+/g, "-");
    const slugExists = await Product.exists({ slug });
    if (slugExists) {
      slug = `${slug}-${Date.now()}`;
    }

    // ۶. ذخیره و آپلود تصاویر
    const files = formData.getAll("images");
    const imageUrls = [];

    for (const file of files) {
      if (file && typeof file.arrayBuffer === "function" && file.size > 0) {
        const url = await saveBannerImage(file);
        if (url) {
          imageUrls.push(url);
          rollbackImages.push(url);
        }
      }
    }

    // ۷. ایجاد سند محصول و انتساب createdBy از سشن سرور
    const product = await Product.create({
      ...rawData,
      slug,
      images: imageUrls,
      createdBy: userId,
    });

    const populatedProduct = await Product.findById(product._id)
      .populate("category", "name")
      .populate("createdBy", "name email")
      .lean();

    return NextResponse.json(
      { success: true, data: populatedProduct },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating product:", error);

    // پاکسازی و رول‌بک فایل‌های آپلود شده در صورت بروز هرگونه خطا
    if (rollbackImages.length > 0) {
      for (const url of rollbackImages) {
        await removeUploadFile(url);
      }
    }

    const status = error?.status || 500;
    const message = error?.message || "خطای سرور در ایجاد محصول";
    return jsonError(message, status);
  }
}

export async function GET(request) {
  try {
    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    const page = Math.max(DEFAULT_PAGE, parseInt(searchParams.get("page") || "", 10) || DEFAULT_PAGE);
    const limit = Math.min(MAX_LIMIT, Math.max(1, parseInt(searchParams.get("limit") || "", 10) || DEFAULT_LIMIT));
    const category = searchParams.get("category");
    const isActive = searchParams.get("isActive");
    const sort = searchParams.get("sort") || "-createdAt";

    const query = {};
    if (category) query.category = category;
    if (isActive === "true" || isActive === "false") query.isActive = isActive === "true";

    const [products, total] = await Promise.all([
      Product.find(query)
        .populate("category", "name")
        .populate("createdBy", "name email")
        .sort(sort)
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Product.countDocuments(query),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        products,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    console.error("Error listing products:", error);
    return jsonError("خطای سرور", 500);
  }
}
