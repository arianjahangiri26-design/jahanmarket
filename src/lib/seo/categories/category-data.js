import { cache } from 'react';
 import Category from '@/models/Category';
import connectToDatabase from '@/lib/database/db';
 
// Share category data between page rendering and metadata in one request.
export const getCategoryCatalog = cache(async () => {
  await connectToDatabase();

  const categories = await Category.find({ isActive: { $ne: false } })
    .select('_id name slug description image parent seo updatedAt')
    .lean();

  return {
    categories,
    byId: new Map(categories.map((category) => [String(category._id), category])),
    bySlug: new Map(categories.map((category) => [category.slug, category])),
  };
});

function isValidSegment(slug) {
  return (
    typeof slug === 'string' &&
    slug.length > 0 &&
    slug === slug.trim() &&
    slug !== '.' &&
    slug !== '..' &&
    !/[\\/]/.test(slug)
  );
}

export function getCategoryTrail(category, byId) {
  const trail = [];
  const visited = new Set();
  let current = category;

  while (current) {
    const id = String(current._id);
    if (visited.has(id) || !isValidSegment(current.slug)) return null;

    visited.add(id);
    trail.push(current);

    if (!current.parent) return trail.reverse();

    // A missing or inactive parent makes this branch unavailable.
    current = byId.get(String(current.parent));
  }

  return null;
}
