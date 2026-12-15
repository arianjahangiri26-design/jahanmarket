// src/app/(main)/categories/[[...category]]/page.jsx

import { notFound, redirect } from "next/navigation";
import FetchCategoryProductsLogic from "@/components/main/fetch-category-products/logic/fetchCategoryProductsLogic";
  
 
 import CategoryJsonLd from "@/lib/seo/categories/category-ld/CategoryJsonLd";
import { generateCategoryMetadata, resolveCategoryPageData } from "@/lib/seo/categories/category-page-resolver";
 
/**
 * Generates dynamic SEO metadata (Title, Description, Canonical URL, OpenGraph, Twitter Cards)
 * for the current category route segment.
 *
 * @param {{ params: Promise<{ category?: string[] }>, searchParams: Promise<Record<string, string | string[]>> }} props
 * @returns {Promise<import("next").Metadata>}
 */
export async function generateMetadata({ params, searchParams }) {
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;

  return await generateCategoryMetadata({
    params: resolvedParams,
    searchParams: resolvedSearchParams,
  });
}

/**
 * Category & Product Listing Server Page Component.
 * Validates the category hierarchy, renders structured data (Schema.org),
 * and mounts the presentation/logic layers.
 *
 * @param {{ params: Promise<{ category?: string[] }>, searchParams: Promise<Record<string, string | string[]>> }} props
 */
export default async function CategoryProductPage({ params, searchParams }) {
  // Await asynchronous route parameters in modern Next.js App Router
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;

  const rawSlugParts = resolvedParams?.category;
  const rawSearchQuery = resolvedSearchParams?.q;

  // Normalize slug segments into a clean string array
  const slugParts = Array.isArray(rawSlugParts)
    ? rawSlugParts
    : rawSlugParts
      ? [rawSlugParts]
      : [];

  // Normalize optional search query string
  const searchQuery = Array.isArray(rawSearchQuery)
    ? rawSearchQuery[0] || ""
    : rawSearchQuery || "";

  // Resolve category context, trail validation, and Schema.org structured data
  const { category, trail, schema, redirectUrl, isValid } =
    await resolveCategoryPageData(slugParts);

  // If the URL hierarchy is canonicalized elsewhere, redirect cleanly (308/307)
  if (redirectUrl) {
    redirect(redirectUrl);
  }

  // Trigger 404 if slug segments are present but category or hierarchy does not exist / is inactive
  if (!isValid && slugParts.length > 0) {
    notFound();
  }

  return (
    <>
      {/* 1. Structured Data for Search Engines (CollectionPage & BreadcrumbList) */}
      {schema && <CategoryJsonLd schema={schema} />}

      {/* 2. Client / Core Business Logic Component for Fetching and Filtering Products */}
      <FetchCategoryProductsLogic
        slugParts={slugParts}
        searchQuery={searchQuery}
        category={category}
        trail={trail}
      />
    </>
  );
}
