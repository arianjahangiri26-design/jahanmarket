import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import mongoose from "mongoose";

import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import Category from "@/models/Category";
import Product from "@/models/product";
import { productSchema } from "@/lib/validators/admin/product/product.schema";
import { removeUploadFile, saveBannerImage } from "@/lib/upload-manager/server/uploadFileHelperServer";
import connectToDatabase from "@/lib/database/db";

// Force Node.js runtime and dynamic execution for API routes
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Standard error response helper.
 * 
 * @param {string} message - Error description message
 * @param {number} [status=400] - HTTP status code
 * @returns {NextResponse}
 */
function jsonError(message, status = 400) {
  return NextResponse.json({ success: false, error: message }, { status });
}

/**
 * Authenticates and authorizes admin access via NextAuth session.
 * 
 * @returns {Promise<Object|null>} Session user object or null
 */
function requireAdmin(session) {
  return session?.user?.role === "admin" ? session : null;
}

/**
 * Safely parses a JSON string field from FormData.
 * 
 * @param {FormData} formData - Incoming multipart form data
 * @param {string} key - Field key
 * @param {any} fallback - Default fallback value
 * @returns {any} Parsed value or fallback
 */
function parseJsonField(formData, key, fallback) {
  const value = formData.get(key);
  if (!value) return fallback;
  try {
    return JSON.parse(String(value));
  } catch {
    return fallback;
  }
}

/**
 * Extracts and trims a string from FormData.
 * 
 * @param {FormData} formData - Incoming multipart form data
 * @param {string} key - Field key
 * @param {string} [fallback=""] - Fallback string
 * @returns {string}
 */
function getFormString(formData, key, fallback = "") {
  const value = formData.get(key);
  return value === null ? fallback : String(value).trim();
}

/**
 * Processes newly uploaded image files from FormData.
 * 
 * @param {FormData} formData - Incoming form data
 * @returns {Promise<string[]>} Array of uploaded image URLs
 */
async function processUploadedImages(formData) {
  const uploadedUrls = [];
  const files = formData.getAll("images");

  for (const file of files) {
    if (file && typeof file.arrayBuffer === "function" && file.size > 0) {
      const url = await saveBannerImage(file);
      if (url) uploadedUrls.push(url);
    }
  }

  return uploadedUrls;
}

/**
 * GET /api/products/[id]
 * Fetches a single product by ID with populated references.
 */
export async function GET(_request, { params }) {
  try {
    await connectToDatabase();
    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return jsonError("شناسه محصول نامعتبر است", 400);
    }

    const product = await Product.findById(id)
      .populate("category", "name")
      .populate("createdBy", "name email")
      .lean();

    if (!product) {
      return jsonError("محصول یافت نشد", 404);
    }

    return NextResponse.json({ success: true, data: product });
  } catch (error) {
    console.error("Error fetching product:", error);
    return jsonError("خطای سرور", 500);
  }
}

/**
 * PUT /api/products/[id]
 * Updates an existing product with validation, slug uniqueness checks, and image management.
 */
export async function PUT(request, { params }) {
  let newlyUploadedImages = [];

  try {
    const session = await getServerSession(authOptions);
    if (!requireAdmin(session)) {
      return jsonError("دسترسی غیرمجاز", 401);
    }

    await connectToDatabase();
    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return jsonError("شناسه محصول نامعتبر است", 400);
    }

    const product = await Product.findById(id);
    if (!product) {
      return jsonError("محصول یافت نشد", 404);
    }

    const formData = await request.formData();

    // 1. Build and sanitize raw input payload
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

    // 2. Validate against Zod schema
    const validation = productSchema.safeParse(rawData);
    if (!validation.success) {
      const issue = validation.error.issues[0];
      return jsonError(issue ? `${issue.path.join(".")}: ${issue.message}` : "داده‌های ورودی نامعتبر است", 400);
    }

    // 3. Verify category existence
    if (rawData.category && !(await Category.exists({ _id: rawData.category }))) {
      return jsonError("دسته‌بندی یافت نشد", 404);
    }

    // 4. Handle slug uniqueness
    let slug = rawData.slug || product.slug;
    if (slug && slug !== product.slug && (await Product.exists({ slug, _id: { $ne: id } }))) {
      slug = `${slug}-${Date.now()}`;
    }

    // 5. Handle image uploads and cleanup mapping
    const retainedImages = parseJsonField(formData, "existingImages", product.images || []);
    newlyUploadedImages = await processUploadedImages(formData);
    const finalImages = [...retainedImages, ...newlyUploadedImages];

    const imagesToDeleteFromDisk = (product.images || []).filter(
      (img) => !retainedImages.includes(img)
    );

    // 6. Update database record
    Object.assign(product, rawData, {
      slug,
      images: finalImages,
      updatedBy: session.user?.id || session.user?._id,
    });
    await product.save();

    // 7. Delete unlinked old images from disk
    await Promise.all(imagesToDeleteFromDisk.map((img) => removeUploadFile(img)));

    // 8. Fetch updated product with populated fields
    const updatedProduct = await Product.findById(product._id)
      .populate("category", "name")
      .populate("createdBy", "name email")
      .lean();

    return NextResponse.json({ success: true, data: updatedProduct });
  } catch (error) {
    console.error("Error updating product:", error);

    // Rollback uploaded files if transaction/update fails
    if (newlyUploadedImages.length > 0) {
      await Promise.all(newlyUploadedImages.map((url) => removeUploadFile(url)));
    }

    return jsonError(error?.message || "خطای سرور در ویرایش محصول", error?.status || 500);
  }
}

/**
 * DELETE /api/products/[id]
 * Deletes a product by ID and removes its associated disk files.
 */
export async function DELETE(_request, { params }) {
  try {
    const session = await getServerSession(authOptions);
    if (!requireAdmin(session)) {
      return jsonError("دسترسی غیرمجاز", 401);
    }

    await connectToDatabase();
    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return jsonError("شناسه محصول نامعتبر است", 400);
    }

    const product = await Product.findById(id);
    if (!product) {
      return jsonError("محصول یافت نشد", 404);
    }

    const imagesToDelete = product.images || [];

    // Delete record and associated files concurrently
    await Promise.all([
      Product.deleteOne({ _id: id }),
      ...imagesToDelete.map((img) => removeUploadFile(img)),
    ]);

    return NextResponse.json({ success: true, data: "محصول با موفقیت حذف شد" });
  } catch (error) {
    console.error("Error deleting product:", error);
    return jsonError("خطای سرور در حذف محصول", 500);
  }
}
