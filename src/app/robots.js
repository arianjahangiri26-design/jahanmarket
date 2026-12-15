import { seoConfig } from "@/lib/seo/seo-config";

const privateApiPaths = [
  "/api/admin",
  "/api/auth",
  "/api/cart",
  "/api/order",
  "/api/user-panel",
];

export default function robots() {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Cover each API root, its query variants, and its nested routes.
      disallow: privateApiPaths.flatMap((path) => [
        `${path}$`,
        `${path}?`,
        `${path}/`,
      ]),
    },
    sitemap: new URL("/sitemap.xml", seoConfig.siteUrl).href,
  };
}
