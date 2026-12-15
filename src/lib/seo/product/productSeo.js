const FALLBACK_SITE_URL = "https://jahanmarket.com";

export function getSiteUrl() {
  const value = process.env.NEXT_PUBLIC_SITE_URL || FALLBACK_SITE_URL;
  return value.replace(/\/+$/, "");
}

export function getProductUrl(slug) {
  return `${getSiteUrl()}/products/${encodeURIComponent(slug)}`;
}

export function getAbsoluteImageUrl(image) {
  if (!image) return null;

  try {
    return new URL(image, `${getSiteUrl()}/`).toString();
  } catch {
    return null;
  }
}

function cleanText(value = "") {
  return String(value)
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function getProductDescription(product) {
  const source =
    product.seo?.description ||
    product.summary ||
    product.description ||
    "";

  return cleanText(source).slice(0, 170);
}

export function generateProductMetadata(product) {
  if (!product) {
    return {
      title: "محصول پیدا نشد | جهان مارکت",
      description: "محصول موردنظر پیدا نشد.",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const title =
    cleanText(product.seo?.title) ||
    `${cleanText(product.name)} | قیمت و خرید آنلاین`;

  const description = getProductDescription(product);
  const url = getProductUrl(product.slug);
  const image = getAbsoluteImageUrl(product.images?.[0]);

  return {
    title,
    description,
    alternates: {
      canonical: url,
    },
    robots: {
      index: Boolean(product.isActive),
      follow: true,
      googleBot: {
        index: Boolean(product.isActive),
        follow: true,
        "max-image-preview": "large",
      },
    },
    openGraph: {
      type: "website",
      url,
      siteName: "جهان مارکت",
      locale: "fa_IR",
      title,
      description,
      ...(image
        ? {
            images: [
              {
                url: image,
                alt: cleanText(product.name),
              },
            ],
          }
        : {}),
    },
    twitter: {
      card: image ? "summary_large_image" : "summary",
      title,
      description,
      ...(image ? { images: [image] } : {}),
    },
  };
}
