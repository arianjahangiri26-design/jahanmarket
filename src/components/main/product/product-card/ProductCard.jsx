"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { LuShoppingBag, LuCheck } from "react-icons/lu";

const formatPrice = (value) => Number(value || 0).toLocaleString("fa-IR");

const stripHtml = (value = "") =>
  String(value).replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();

export default function ProductCard({ product, onAddToCart }) {
  const [isAdded, setIsAdded] = useState(false);

  useEffect(() => {
    if (!isAdded) return;

    const timeout = setTimeout(() => setIsAdded(false), 1400);
    return () => clearTimeout(timeout);
  }, [isAdded]);

  if (!product || product.isActive === false) return null;

  const productId = String(product._id || product.id || "");
  if (!/^[a-f0-9]{24}$/i.test(productId)) return null;

  const title = product.title || product.name || "محصول بدون نام";
  const stock = Number(
    product.stock ?? product.countInStock ?? product.quantity ?? 0
  );
  const isOutOfStock = stock <= 0;

  const originalPrice = Number(product.price) || 0;
  const salePrice = Number(product.salePrice) || 0;
  let discountPercent = Math.min(
    Math.max(Number(product.discountprice ?? product.discountPrice) || 0, 0),
    99
  );
  let finalPrice = originalPrice;

  if (salePrice > 0 && salePrice < originalPrice) {
    finalPrice = salePrice;
    discountPercent = Math.round(
      ((originalPrice - salePrice) / originalPrice) * 100
    );
  } else if (discountPercent > 0) {
    finalPrice = Math.round(
      originalPrice - (originalPrice * discountPercent) / 100
    );
  }

  const rawImage =
    Array.isArray(product.images) && product.images.length > 0
      ? product.images[0]
      : product.image;

  const imageSrc =
    (typeof rawImage === "string"
      ? rawImage
      : rawImage?.secure_url || rawImage?.url) || "/file.svg";

  const ageInDays = product.createdAt
    ? (Date.now() - new Date(product.createdAt).getTime()) / 86400000
    : Infinity;
  const isFresh = ageInDays >= 0 && ageInDays <= 3;

  const rawText =
    product.summary || product.shortDescription || product.description || "";
  const cleanSummary =
    stripHtml(rawText) || "برای مشاهده جزئیات و مشخصات، وارد صفحه محصول شوید.";

  const slug = typeof product.slug === "string" ? product.slug.trim() : "";
  const productHref = `/product-details/${productId.toLowerCase()}${
    slug ? `/${encodeURIComponent(slug)}` : ""
  }`;

  function handleAddToCart(event) {
    event.preventDefault();
    event.stopPropagation();

    if (isOutOfStock) return;
    if (typeof onAddToCart === "function") onAddToCart(product);

    setIsAdded(true);
  }

  return (
    <article
      className={`group relative mx-auto flex h-full w-full max-w-[325px] flex-col overflow-hidden rounded-[26px] border bg-[#FDFDFC] p-3 transition-all duration-500 ease-out sm:p-3.5 hover:-translate-y-1.5 ${
        isOutOfStock
          ? "border-stone-200/90 opacity-75 shadow-none"
          : "border-stone-200/80 shadow-[0_4px_24px_-6px_rgba(35,43,37,0.05)] hover:border-[#2D5A3C]/35 hover:shadow-[0_20px_38px_-10px_rgba(45,90,60,0.14)]"
      }`}
    >
      <div className="relative aspect-square w-full overflow-hidden rounded-[20px] bg-gradient-to-b from-[#F7F8F5] via-[#F2F5F0] to-[#E9EFE7]/80 p-4">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(45,90,60,0.08)_0%,transparent_70%)] opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

        <div className="pointer-events-none absolute right-3 top-3 z-10 flex flex-wrap gap-1.5">
          {isOutOfStock ? (
            <span className="rounded-full border border-stone-700/20 bg-stone-900/85 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
              ناموجود
            </span>
          ) : (
            <>
              {isFresh && (
                <span className="rounded-full border border-emerald-700/20 bg-[#2D5A3C] px-2.5 py-1 text-[11px] font-semibold text-white shadow-sm">
                  تازه
                </span>
              )}

              {discountPercent > 0 && (
                <span className="rounded-full border border-orange-700/20 bg-[#C85D3E] px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">
                  {discountPercent.toLocaleString("fa-IR")}٪ تخفیف
                </span>
              )}
            </>
          )}
        </div>

        <Link
          href={productHref}
          className="relative flex h-full w-full items-center justify-center outline-none"
          aria-label={title}
        >
          <Image
            src={imageSrc}
            alt={title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 320px"
            className={`object-contain p-2 transition-transform duration-700 ease-out group-hover:scale-106 ${
              isOutOfStock ? "grayscale opacity-35" : ""
            }`}
          />
        </Link>
      </div>

      <div className="flex flex-1 flex-col px-1 pt-3.5 text-right">
        <span className="text-[11px] font-medium tracking-wide text-[#738276]">
          سنترا • اصالت و طبیعت
        </span>

        <h3 className="mt-1 line-clamp-1 text-[15.5px] font-black text-[#1F2923] transition-colors duration-300 group-hover:text-[#2D5A3C]">
          <Link
            href={productHref}
            className="outline-none focus-visible:underline"
          >
            {title}
          </Link>
        </h3>

        <p className="mt-2.5 mb-1 line-clamp-2 min-h-[42px] text-[12.5px] leading-relaxed text-[#6B7D6F]">
          {cleanSummary}
        </p>

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-stone-200/70 pt-3.5">
          <div className="flex flex-col justify-center">
            {isOutOfStock ? (
              <span className="text-[12.5px] font-semibold text-stone-400">
                در حال حاضر ناموجود
              </span>
            ) : (
              <>
                {discountPercent > 0 && (
                  <span className="text-[11px] font-medium text-[#C85D3E] line-through">
                    {formatPrice(originalPrice)}
                  </span>
                )}

                <div className="flex items-baseline gap-1">
                  <span className="text-[20px] font-black tracking-tight text-[#1C261F]">
                    {formatPrice(finalPrice)}
                  </span>
                  <span className="text-[11px] font-bold text-[#2D5A3C]">
                    تومان
                  </span>
                </div>
              </>
            )}
          </div>

          <button
            type="button"
            disabled={isOutOfStock}
            onClick={handleAddToCart}
            aria-label={`افزودن ${title} به سبد خرید`}
            className={`group/btn relative flex h-10 items-center justify-center gap-1.5 rounded-full px-3.5 text-xs font-bold transition-all duration-300 outline-none focus-visible:ring-2 focus-visible:ring-[#2D5A3C] active:scale-95 ${
              isOutOfStock
                ? "cursor-not-allowed bg-stone-100 text-stone-400 border border-stone-200"
                : isAdded
                  ? "bg-[#25633C] text-white shadow-md shadow-[#25633C]/25"
                  : "bg-[#2D5A3C] text-white shadow-sm shadow-[#2D5A3C]/20 hover:bg-[#22462E] hover:shadow-md hover:shadow-[#2D5A3C]/30"
            }`}
          >
            {isAdded ? (
              <>
                <LuCheck className="text-base animate-in fade-in zoom-in duration-200" />
                <span>ثبت شد</span>
              </>
            ) : (
              <>
                <LuShoppingBag className="text-sm transition-transform duration-300 group-hover/btn:-translate-y-0.5" />
                <span>خرید</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
