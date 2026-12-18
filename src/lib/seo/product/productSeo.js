const FALLBACK_SITE_URL = "https://jahanmarket.com";

export function getSiteUrl() {
  const value =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() || FALLBACK_SITE_URL;

  const url = /^https?:\/\//i.test(value) ? value : `https://${value}`;

  return new URL(url).origin;
}

export function getProductUrl(product) {
  const id = String(product?._id ?? product?.id ?? "").trim();
  if (!id) return null;

  const slug = typeof product.slug === "string" ? product.slug.trim() : "";

  const path = `/product-details/${encodeURIComponent(id.toLowerCase())}${
    slug ? `/${encodeURIComponent(slug)}` : ""
  }`;

  return new URL(path, getSiteUrl()).href;
}

export function getAbsoluteImageUrl(image) {
  const source =
    typeof image === "string" ? image : image?.secure_url || image?.url;

  if (typeof source !== "string" || !source.trim()) return null;

  try {
    const url = new URL(source.trim(), `${getSiteUrl()}/`);

    return url.protocol === "https:" || url.protocol === "http:"
      ? url.href
      : null;
  } catch {
    return null;
  }
}

function cleanText(value) {
  return String(value ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function getProductDescription(product) {
  return cleanText(
    product?.seo?.description ||
      product?.summary ||
      product?.shortDescription ||
      product?.description
  ).slice(0, 170);
}

export function generateProductMetadata(product) {
  if (!product) {
    return {
      title: "محصول پیدا نشد | سنترا",
      description: "محصول موردنظر پیدا نشد.",
      robots: { index: false, follow: false },
    };
  }

  const name = cleanText(product.name) || "محصول";
  const title = cleanText(product.seo?.title) || `${name} | خرید آنلاین و قیمت`;
  const description = getProductDescription(product);
  const url = getProductUrl(product);
  const image = getAbsoluteImageUrl(product.images?.[0] || product.image);
  const index = Boolean(product.isActive);

  return {
    title,
    description,
    ...(url ? { alternates: { canonical: url } } : {}),
    robots: {
      index,
      follow: true,
      googleBot: {
        index,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    openGraph: {
      type: "website",
      siteName: "سنترا",
      locale: "fa_IR",
      title,
      description,
      ...(url ? { url } : {}),
      ...(image ? { images: [{ url: image, alt: name }] } : {}),
    },
    twitter: {
      card: image ? "summary_large_image" : "summary",
      title,
      description,
      ...(image ? { images: [image] } : {}),
    },
  };
}
