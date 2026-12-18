import { cache } from "react";
import { notFound } from "next/navigation";

import connectToDatabase from "@/lib/database/db";
import Product from "@/models/product";
import Category from "@/models/Category";
import ProductDetailsLogic from "@/components/main/product/productDetails/logic/ProductDetailsLogic";
 
import {
  generateProductMetadata,
  getSiteUrl,
} from "@/lib/seo/product/productSeo";
import { createProductJsonLd, serializeJsonLd } from "@/lib/seo/product/json-ld/product-json-ld";

export const runtime = "nodejs";

async function getRouteId(params) {
  const { id } = (await params) ?? {};
  const first = Array.isArray(id) ? id[0] : id;
  return typeof first === "string" ? first.toLowerCase() : "";
}

const loadProduct = cache(async (id) => {
  if (!/^[a-f0-9]{24}$/.test(id)) return null;

  await connectToDatabase();

  const product = await Product.findOne({ _id: id, isActive: true })
    .select("-createdBy -__v")
    .populate({ path: "category", select: "name", model: Category })
    .lean()
    .exec();

  return product ? JSON.parse(JSON.stringify(product)) : null;
});

function getCanonicalUrl(product) {
  const slug = typeof product.slug === "string" ? product.slug.trim() : "";
  const path = `/product-details/${product._id}${
    slug ? `/${encodeURIComponent(slug)}` : ""
  }`;

  const site = getSiteUrl();
  const origin = /^https?:\/\//i.test(site) ? site : `https://${site}`;

  return new URL(path, origin).href;
}

export async function generateMetadata({ params }) {
  const product = await loadProduct(await getRouteId(params));

  if (!product) return generateProductMetadata(null);

  const metadata = generateProductMetadata(product);
  const url = getCanonicalUrl(product);

  return {
    ...metadata,
    alternates: { ...metadata.alternates, canonical: url },
    ...(metadata.openGraph && {
      openGraph: { ...metadata.openGraph, url },
    }),
  };
}

export default async function ProductPage({ params }) {
  const product = await loadProduct(await getRouteId(params));

  if (!product) notFound();

  const schema = createProductJsonLd(product);
  const url = getCanonicalUrl(product);
  const jsonLd = schema && {
    ...schema,
    url,
    ...(schema.offers && !Array.isArray(schema.offers)
      ? { offers: { ...schema.offers, url } }
      : {}),
  };

  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
        />
      )}

      <ProductDetailsLogic initialProduct={product} />
    </>
  );
}
