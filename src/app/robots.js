import { seoConfig } from "@/lib/seo/seo-config";

const privateApiPaths = [
  "/api/admin",
  "/api/auth",
  "/api/cart",
  "/api/order",
  "/api/user-panel",
];

// اطمینان از وجود پروتکل در دامنه
function getBaseUrl(url) {
  if (!url) return "https://centra.ir";
  const cleanUrl = url.trim().replace(/\/+$/, "");
  return cleanUrl.startsWith("http://") || cleanUrl.startsWith("https://")
    ? cleanUrl
    : `https://${cleanUrl}`;
}

export default function robots() {
  const baseUrl = getBaseUrl(seoConfig?.siteUrl);

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // مسدودسازی دسترسی بات‌ها به روت‌های حساس و خصوصی
      disallow: privateApiPaths.flatMap((path) => [
        `${path}$`,
        `${path}?`,
        `${path}/`,
      ]),
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
