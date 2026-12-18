import mongoose from "mongoose";
 import connectToDatabase from "@/lib/database/db";
 
import Product from "@/models/product";

/**
 * Resolve product and its ID from URL parameters (slug or ObjectId)
 * Designed for server-side metadata resolution and direct DB lookup
 *
 * @param {Object} params - Route parameters containing slug/id
 * @returns {Promise<{ product: Object|null, productId: string|null }>+
 * *}
 */
export async function resolveProductMetadata(params) {
  try {
    if (!params) {
      return { product: null, productId: null };
    }

    // Connect directly to DB (avoids local HTTP fetch ECONNREFUSED in SSR/Build)
    await connectToDatabase();

    // Extract identifier (slug or id) and decode URI encoding (especially for Persian slugs)
    const rawParam = params.slug || params.id;
    if (!rawParam) {
      return { product: null, productId: null };
    }

    const decodedParam = decodeURIComponent(rawParam).trim();

    // Build query: match either by slug or by _id if it's a valid MongoDB ObjectId
    const conditions = [{ slug: decodedParam }];

    if (mongoose.Types.ObjectId.isValid(decodedParam)) {
      conditions.push({ _id: decodedParam });
    }

    const product = await Product.findOne({ $or: conditions })
      .select("-__v")
      .lean();

    if (!product) {
      return { product: null, productId: null };
    }

    // Ensure _id is converted to plain string
    const productId = product._id?.toString() || null;

    return {
      product: {
        ...product,
        _id: productId,
      },
      productId,
    };
  } catch (error) {
    console.error("Error in resolveProductMetadata:", error);
    return { product: null, productId: null };
  }
}
