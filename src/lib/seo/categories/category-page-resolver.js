// src/lib/seo/categories/category-page-resolver.js

/**
 * Resolves category page data by slug or category path.
 */
export async function resolveCategoryPageData(params) {
  const categoryParam = params?.category;
  const slug = Array.isArray(categoryParam) ? categoryParam[categoryParam.length - 1] : categoryParam;

  return {
    categorySlug: slug || null,
    canonicalPath: slug ? `/categories/${slug}` : "/categories",
  };
}

/**
 * Generates dynamic SEO metadata for category pages.
 */
export async function generateCategoryMetadata({ params }) {
  const { categorySlug, canonicalPath } = await resolveCategoryPageData(params);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://centra.ir";

  const title = categorySlug
    ? `خرید و قیمت ${decodeURIComponent(categorySlug)} | سنترا`
    : "دسته‌بندی محصولات گیاهی و سنتی | سنترا";

  const description = categorySlug
    ? `بررسی و خرید بهترین انواع ${decodeURIComponent(categorySlug)} با خلوص صددرصد و ضمانت اصالت در فروشگاه سنترا.`
    : "مشاهده انواع عرقیات ناب و محصولات گیاهی سنتی در فروشگاه اینترنتی سنترا.";

  return {
    title,
    description,
    alternates: {
      canonical: `${siteUrl}${canonicalPath}`,
    },
    openGraph: {
      title,
      description,
      url: `${siteUrl}${canonicalPath}`,
      siteName: "سنترا",
      locale: "fa_IR",
      type: "website",
    },
  };
}
