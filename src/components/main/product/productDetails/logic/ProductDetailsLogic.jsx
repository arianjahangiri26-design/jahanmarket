"use client";

import { useMemo, useState, useEffect } from "react";
import { useFetch } from "@/hooks/crud/UseCrud";
import ProductDetailsView from "../ui/ProductDetailsView";
import ProductSkeleton from "@/lib/loading/skeleton/main/product/productSkeleton";
 console.log("hi 1 ");
 
// Normalize different API shapes into a single product object
function extractProduct(payload) {
  if (!payload) return null;

  // Single product object directly
  if (payload._id && payload.name) return payload;

  // Wrapped in { data: { products: [...] } }
  if (Array.isArray(payload?.data?.products) && payload.data.products.length > 0) {
    return payload.data.products[0];
  }

  // Wrapped in { data: { product: {...} } }
  if (payload?.data?.product?._id) {
    return payload.data.product;
  }

  // Wrapped in { data: {...} }
  if (payload?.data?._id) {
    return payload.data;
  }

  // Wrapped in { products: [...] }
  if (Array.isArray(payload?.products) && payload.products.length > 0) {
    return payload.products[0];
  }

  return null;
}

export default function ProductDetailsLogic({ id, initialProduct }) {
  // Normalize initial server product
  const normalizedInitial = useMemo(() => extractProduct(initialProduct), [initialProduct]);
  const [product, setProduct] = useState(normalizedInitial);

  // Client-side fetch only if server hydration missed the product
  const shouldFetch = !normalizedInitial && Boolean(id);

  const { data, loading, error } = useFetch(
    shouldFetch
      ? {
          method: "GET",
          url: `/api/products/${encodeURIComponent(id)}`,
        }
      : null,
    [id, shouldFetch]
  );

  // Sync state if initialProduct arrives or changes
  useEffect(() => {
    if (normalizedInitial) {
      setProduct(normalizedInitial);
    }
  }, [normalizedInitial]);

  // Sync state if fetched from client
  useEffect(() => {
    if (data) {
      const parsed = extractProduct(data);
      if (parsed) setProduct(parsed);
    }
  }, [data]);

  // Active loading state
  if (   loading) {
    return <ProductSkeleton />;
  }

  // Error or completely missing state
  if (!product && (!loading || error)) {
    return (
      <div
        className="flex min-h-[400px] flex-col items-center justify-center p-8 text-center"
        dir="rtl"
      >
        <p className="text-lg font-bold text-[#232B25]">محصول مورد نظر یافت نشد.</p>
        <p className="mt-2 text-sm text-[#5A685D]">
          ممکن است این محصول غیرفعال شده باشد یا لینک آن اشتباه باشد.
        </p>
      </div>
    );
  }

  return <ProductDetailsView product={product} />;
}
