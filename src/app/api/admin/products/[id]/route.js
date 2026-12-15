import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";

import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import Category from "@/models/Category";
import Product from "@/models/product";
import { productSchema } from "@/lib/validators/admin/product/product.schema";
import { removeUploadFile, saveBannerImage } from "@/lib/upload-manager/server/uploadFileHelperServer";
import connectToDatabase from "@/lib/database/db";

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

export async function GET(_request, { params }) {
  try {
    await connectToDatabase();
    const { id } = await params;

    const product = await Product.findById(id)
      .populate("category", "name")
      .populate("createdBy", "name email")
      .lean();

    if (!product) return jsonError("محصول یافت نشد", 404);

    return NextResponse.json({ success: true, data: product });
  } catch (error) {
    console.error("Error fetching product:", error);
    return jsonError("خطای سرور", 500);
  }
}

export async function PUT(request, { params }) {
  const newlyUploadedImages = [];

  try {
    // ۱. تایید هویت و دسترسی ادمین از طریق سشن
    const session = await requireAdmin();
    if (!session) {
      return jsonError("دسترسی غیرمجاز", 401);
    }

    const userId = session.user?.id || session.user?._id;

    await connectToDatabase();
    const { id } = await params;

    const product = await Product.findById(id);
    if (!product) return jsonError("محصول یافت نشد", 404);

    const formData = await request.formData();

    const rawData = {
      name: formData.get("name") ? getFormString(formData, "name") : product.name,
      slug: formData.get("slug") ? getFormString(formData, "slug") : product.slug,
      price: formData.has("price") ? Number(formData.get("price")) : product.price,
      salePrice: formData.has("salePrice")
        ? formData.get("salePrice") ? Number(formData.get("salePrice")) : null
        : product.salePrice,
      stock: formData.has("stock") ? Number(formData.get("stock")) : product.stock,
      category: formData.get("category") ? getFormString(formData, "category") : String(product.category),
      description: formData.get("description") ? getFormString(formData, "description") : product.description,
      summary: formData.get("summary") ? getFormString(formData, "summary") : product.summary,
      brand: formData.get("brand") ? getFormString(formData, "brand") : product.brand,
      sku: formData.get("sku") ? getFormString(formData, "sku") : product.sku,
      isActive: formData.has("isActive") ? formData.get("isActive") === "true" : product.isActive,
      seo: parseJsonField(formData, "seo", product.seo || {}),
      features: parseJsonField(formData, "features", product.features || []),
    };

    // ۲. اعتبارسنجی با Schema
    const validation = productSchema.safeParse(rawData);
    if (!validation.success) {
      const issue = validation.error.issues[0];
      return jsonError(issue ? `${issue.path.join(".")}: ${issue.message}` : "داده‌های ورودی نامعتبر است", 400);
    }

    if (rawData.category) {
      const categoryExists = await Category.exists({ _id: rawData.category });
      if (!categoryExists) return jsonError("دسته‌بندی یافت نشد", 404);
    }

    // ۳. بررسی و تولید اسلاگ یکتا
    let slug = rawData.slug || product.slug;
    if (slug && slug !== product.slug) {
      const slugExists = await Product.exists({ slug, _id: { $ne: id } });
      if (slugExists) slug = `${slug}-${Date.now()}`;
    }

    // ۴. تصاویر حفظ‌شده قبلی
    const retainedImages = parseJsonField(formData, "existingImages", product.images || []);

    // ۵. آپلود تصاویر جدید ارسالی
    const files = formData.getAll("images");
    for (const file of files) {
      if (file && typeof file.arrayBuffer === "function" && file.size > 0) {
        const url = await saveBannerImage(file);
        if (url) {
          newlyUploadedImages.push(url);
        }
      }
    }

    const finalImages = [...retainedImages, ...newlyUploadedImages];

    // ۶. پیدا کردن تصاویری که باید از دیسک پاک شوند
    const imagesToDeleteFromDisk = (product.images || []).filter(
      (img) => !retainedImages.includes(img)
    );

    // ۷. به‌روزرسانی در دیتابیس (با نگه‌داشتن createdBy قبلی و ثبت اختیاری updatedBy)
    Object.assign(product, rawData);
    product.slug = slug;
    product.images = finalImages;
    if (userId) {
      product.updatedBy = userId;
    }
    await product.save();

    // ۸. حذف ایمن فایل‌های کنار گذاشته شده از سرور
    for (const imgUrl of imagesToDeleteFromDisk) {
      await removeUploadFile(imgUrl);
    }

    const updatedProduct = await Product.findById(product._id)
      .populate("category", "name")
      .populate("createdBy", "name email")
      .lean();

    return NextResponse.json({ success: true, data: updatedProduct });
  } catch (error) {
    console.error("Error updating product:", error);

    // رول‌بک فایل‌های آپلودی جدید در صورت رخداد خطا
    if (newlyUploadedImages.length > 0) {
      for (const url of newlyUploadedImages) {
        await removeUploadFile(url);
      }
    }

    const status = error?.status || 500;
    const message = error?.message || "خطای سرور در ویرایش محصول";
    return jsonError(message, status);
  }
}

export async function DELETE(_request, { params }) {
  try {
    if (!(await requireAdmin())) {
      return jsonError("دسترسی غیرمجاز", 401);
    }

    await connectToDatabase();
    const { id } = await params;

    const product = await Product.findById(id);
    if (!product) return jsonError("محصول یافت نشد", 404);

    const imagesToDelete = product.images || [];

    await Product.deleteOne({ _id: id });

    // پاکسازی فایل‌های دیسک پس از حذف سند
    for (const imgUrl of imagesToDelete) {
      await removeUploadFile(imgUrl);
    }

    return NextResponse.json({ success: true, data: "محصول با موفقیت حذف شد" });
  } catch (error) {
    console.error("Error deleting product:", error);
    return jsonError("خطای سرور در حذف محصول", 500);
  }
}
