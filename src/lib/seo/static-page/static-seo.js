// src/lib/seo/static-seo.js

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://jahanmarket.com";
const SITE_NAME = "جهان مارکت";

/**
 * Helper to build consistent SEO metadata for static pages
 */
export function buildStaticMetadata({
  title,
  description,
  path = "",
  noIndex = false,
  image = "/images/og-default.jpg",
}) {
  const canonicalUrl = `${SITE_URL}${path}`;

  return {
    title: `${title} | ${SITE_NAME}`,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    robots: {
      index: !noIndex,
      follow: !noIndex,
      googleBot: {
        index: !noIndex,
        follow: !noIndex,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    openGraph: {
      title: `${title} | ${SITE_NAME}`,
      description,
      url: canonicalUrl,
      siteName: SITE_NAME,
      locale: "fa_IR",
      type: "website",
      images: [
        {
          url: image.startsWith("http") ? image : `${SITE_URL}${image}`,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${SITE_NAME}`,
      description,
      images: [image.startsWith("http") ? image : `${SITE_URL}${image}`],
    },
  };
}
