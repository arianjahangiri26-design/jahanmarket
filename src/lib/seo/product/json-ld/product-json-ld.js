import {
  getAbsoluteImageUrl,
  getProductDescription,
  getProductUrl,
} from "@/lib/seo/product/productSeo";

function getFinalPriceInToman(product) {
  const rawPrice = product.price;

  if (rawPrice == null || String(rawPrice).trim() === "") return null;

  const price = Number(rawPrice);
  if (!Number.isFinite(price) || price < 0) return null;

  const salePrice = Number(product.salePrice ?? 0);
  const discountAmount = Number(
    product.discountprice ?? product.discountPrice ?? 0
  );

  // همان منطق قیمت در ProductInfoCard: تخفیف مبلغی است، نه درصد.
  if (salePrice > 0 && salePrice < price) return salePrice;
  if (discountAmount > 0 && discountAmount < price) {
    return price - discountAmount;
  }

  return price;
}

export function createProductJsonLd(product) {
  if (!product?.name) return null;

  const url = getProductUrl(product);
  const image = getAbsoluteImageUrl(product.images?.[0] || product.image);
  const description = getProductDescription(product);
  const finalPrice = getFinalPriceInToman(product);
  const isAvailable = product.isActive !== false && Number(product.stock) > 0;

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    ...(url ? { url } : {}),
    ...(image ? { image: [image] } : {}),
    ...(description ? { description } : {}),
    ...(product.sku ? { sku: String(product.sku) } : {}),
    brand: {
      "@type": "Brand",
      name: product.brand || "سنترا",
    },
    ...(url && finalPrice !== null
      ? {
          offers: {
            "@type": "Offer",
            url,
            priceCurrency: "IRR",
            price: Math.round(finalPrice * 10),
            availability: isAvailable
              ? "https://schema.org/InStock"
              : "https://schema.org/OutOfStock",
          },
        }
      : {}),
  };
}

export function serializeJsonLd(data) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
