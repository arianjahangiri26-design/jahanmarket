import { cache } from "react";
import { notFound } from "next/navigation";
  
 import ProductDetailsLogic from "@/components/main/product/productDetails/logic/ProductDetailsLogic";
import ProductJsonLd from "@/components/seo/ProductJsonLd";
import { resolveProductMetadata } from "@/lib/seo/product/product-page-seo";
import { generateProductMetadata } from "@/lib/seo/product/productSeo";
      
// Share one product lookup between metadata and page rendering.
const loadProduct = cache(async (paramsKey) => {
  const params = JSON.parse(paramsKey);
  const { product, productId } = await resolveProductMetadata(params);

  if (!product || !productId || product.isActive === false) {
    notFound();
  }

  // Support older products that do not yet have a stored slug.
  const slug = product.slug?.trim() || params.slug;

  return { product, productId, seoProduct: { ...product, slug } };
});

export async function generateMetadata({ params }) {
  const { seoProduct } = await loadProduct(JSON.stringify(await params));
  return generateProductMetadata(seoProduct);
}

export default async function ProductPage({ params }) {
  const { product, productId, seoProduct } = await loadProduct(
    JSON.stringify(await params),
  );

  return (
    <>
      <ProductJsonLd product={seoProduct} />
      <ProductDetailsLogic id={productId} initialProduct={product} />
    </>
  );
}
