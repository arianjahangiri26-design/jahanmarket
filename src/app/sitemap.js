import { seoConfig } from "@/lib/seo/seo-config";
import {
  getCategoryCatalog,
  getCategoryTrail,
} from "@/lib/seo/categories/category-data";
import connectToDatabase from "@/lib/database/db";
import Product from "@/models/product";

export const runtime = "nodejs";
export const revalidate = 3600;

const staticPaths = [
  "/",
  "/categories",
  "/static-pages/about-us",
  "/static-pages/contact-us",
  "/static-pages/terms",
];

// تضمین وجود پروتکل و حذف اسلش اضافی از انتهای دامین
function sanitizeBaseUrl(rawUrl) {
  if (!rawUrl) return "https://centra.ir";
  const trimmed = rawUrl.trim().replace(/\/+$/, "");
  return trimmed.startsWith("http://") || trimmed.startsWith("https://")
    ? trimmed
    : `https://${trimmed}`;
}

function createSitemapEntry(path, updatedAt) {
  const rawBase =
    process.env.NEXTAUTH_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : seoConfig?.siteUrl || "https://centra.ir");

  const baseUrl = sanitizeBaseUrl(rawBase);
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = `${baseUrl}${normalizedPath}`;

  if (!updatedAt) return { url };

  const lastModified = new Date(updatedAt);
  return Number.isFinite(lastModified.getTime())
    ? { url, lastModified }
    : { url };
}

async function getSitemapProducts() {
  try {
    await connectToDatabase();
    return await Product.find({ isActive: true })
      .select("_id updatedAt")
      .lean();
  } catch (error) {
    console.error("[Sitemap Error] Products fetch failed:", error);
    return [];
  }
}

export default async function sitemap() {
  let products = [];
  let categories = [];
  let byId = {};

  try {
    const [fetchedProducts, categoryData] = await Promise.all([
      getSitemapProducts(),
      getCategoryCatalog().catch((err) => {
        console.error("[Sitemap Error] Categories fetch failed:", err);
        return { categories: [], byId: {} };
      }),
    ]);

    products = fetchedProducts || [];
    if (categoryData) {
      categories = categoryData.categories || [];
      byId = categoryData.byId || {};
    }
  } catch (err) {
    console.error("[Sitemap Error] Global fetch failed:", err);
  }

  // لینک‌های محصولات
  const productEntries = products.map(({ _id, updatedAt }) => {
    const id = encodeURIComponent(String(_id));
    return createSitemapEntry(`/product-details/${id}`, updatedAt);
  });

  // لینک‌های دسته‌بندی‌ها
  const categoryEntries = [];
  for (const category of categories) {
    const trail = getCategoryTrail?.(category, byId);
    if (!trail?.length) continue;

    const path = trail
      .map(({ slug }) => encodeURIComponent(slug))
      .join("/");

    categoryEntries.push(createSitemapEntry(`/categories/${path}`));
  }

  const entries = [
    ...staticPaths.map((path) => createSitemapEntry(path)),
    ...productEntries,
    ...categoryEntries,
  ];

  // حذف URLهای تکراری
  return [...new Map(entries.map((entry) => [entry.url, entry])).values()];
}
