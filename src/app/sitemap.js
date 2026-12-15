import { seoConfig } from "@/lib/seo/seo-config";
import connectDB from "@/lib/database/connectDB";
import Product from "@/models/Product";
import {
  getCategoryCatalog,
  getCategoryTrail,
} from "@/lib/seo/categories/category-data";

// Mongoose requires the Node.js runtime.
export const runtime = "nodejs";
export const revalidate = 3600;

const staticPaths = [
  "/",
  "/categories",
  "/static-pages/about-us",
  "/static-pages/contact-us",
  "/static-pages/terms",
];

function createSitemapEntry(path, updatedAt) {
  const url = new URL(path, seoConfig.siteUrl).href;

  if (!updatedAt) return { url };

  const lastModified = new Date(updatedAt);
  return Number.isFinite(lastModified.getTime())
    ? { url, lastModified }
    : { url };
}

async function getSitemapProducts() {
  await connectDB();

  return Product.find({ isActive: true })
    .select("_id updatedAt")
    .lean();
}

export default async function sitemap() {
  const [products, { categories, byId }] = await Promise.all([
    getSitemapProducts(),
    getCategoryCatalog(),
  ]);

  // Match the canonical product URL used by the product page.
  const productEntries = products.map(({ _id, updatedAt }) => {
    const id = encodeURIComponent(String(_id));
    return createSitemapEntry(`/product-details/${id}`, updatedAt);
  });

  const categoryEntries = [];

  for (const category of categories) {
    // Reuse the page's hierarchy validation and skip unavailable branches.
    const trail = getCategoryTrail(category, byId);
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

  // Emit each canonical URL once.
  return [...new Map(entries.map((entry) => [entry.url, entry])).values()];
}
