"use client";

import React from "react";
import { priceFormatter } from "@/lib/utils/priceFormatter";
import { AddToCartLogic } from "@/shared/cart/AddToCartLogic";
import {
  LuCircleCheck,
  LuCircleSlash,
  LuMessageSquare,
  LuTruck,
  LuShieldCheck,
  LuHeadphones,
  LuPackage,
  LuArrowDown,
  LuPercent,
} from "react-icons/lu";

export default function ProductInfoCard({ product, commentsCount = 0 }) {
  const stock = Number(product?.stock ?? 0);
  const originalPrice = Number(product?.price ?? 0);

  // Handle both salePrice (from DB) and discountprice naming
  const salePrice = Number(product?.salePrice ?? 0);
  const discountAmount = Number(product?.discountprice ?? product?.discountPrice ?? 0);

  let finalPrice = originalPrice;
  let hasDiscount = false;
  let discountPercent = 0;

  if (salePrice > 0 && salePrice < originalPrice) {
    finalPrice = salePrice;
    hasDiscount = true;
    discountPercent = Math.round(((originalPrice - salePrice) / originalPrice) * 100);
  } else if (discountAmount > 0 && discountAmount < originalPrice) {
    finalPrice = originalPrice - discountAmount;
    hasDiscount = true;
    discountPercent = Math.round((discountAmount / originalPrice) * 100);
  }

  const isActive = product?.isActive !== false;
  const isAvailable = Boolean(isActive && stock > 0);

  const categoryName = product?.category?.name || "عمومی";
  const productName = product?.name || "بدون نام";

  const handleScrollToComments = () => {
    const section = document.getElementById("comments-section");
    if (section) {
      section.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const services = [
    {
      icon: <LuShieldCheck className="text-xl" />,
      title: "۷ روز مهلت مرجوعی",
      desc: "تضمین بازگشت کالا در صورت وجود مشکل یا مغایرت.",
      wrapperClass: "border-[#2D5A3C]/10 bg-[#FAF9F5]",
      iconClass: "bg-[#2D5A3C] text-white",
    },
    {
      icon: <LuTruck className="text-xl" />,
      title: "ارسال سریع",
      desc: "تحویل سریع و هماهنگ در کوتاه‌ترین زمان ممکن.",
      wrapperClass: "border-[#3A6B4E]/10 bg-[#F4F7F4]",
      iconClass: "bg-[#3A6B4E] text-white",
    },
    {
      icon: <LuHeadphones className="text-xl" />,
      title: "پشتیبانی ۲۴ ساعته",
      desc: "پاسخ‌گویی و پیگیری سفارش در تمام روزهای هفته.",
      wrapperClass: "border-[#2D5A3C]/10 bg-[#EBF1EC]/60",
      iconClass: "bg-[#232B25] text-white",
    },
  ];

  return (
    <div dir="rtl">
      <section className="overflow-hidden rounded-[32px] border border-[#2D5A3C]/15 bg-white shadow-[0_20px_50px_rgba(45,90,60,0.1)]">
        {/* Header container */}
        <div className="relative overflow-hidden border-b border-[#2D5A3C]/15 bg-gradient-to-br from-[#2D5A3C] via-[#3A6B4E] to-[#232B25] px-5 py-6 text-white sm:px-7">
          <div className="relative">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-white/20 bg-white/15 px-3 py-1.5 text-xs font-bold text-[#FAF9F5] backdrop-blur-sm">
                {categoryName}
              </span>

              <span
                className={`rounded-full border px-3 py-1.5 text-[12px] font-bold backdrop-blur-sm ${
                  isAvailable
                    ? "border-emerald-300/30 bg-emerald-400/20 text-emerald-100"
                    : "border-rose-300/30 bg-rose-400/20 text-rose-100"
                }`}
              >
                {isAvailable ? "موجود در انبار" : "ناموجود"}
              </span>

              {hasDiscount && (
                <span className="flex items-center gap-1 rounded-full border border-[#C86D51]/40 bg-[#C86D51]/30 px-3 py-1.5 text-xs font-black text-white shadow-sm">
                  <LuPercent className="text-xs" />
                  <span>تخفیف ویژه {discountPercent > 0 ? `${discountPercent}٪` : ""}</span>
                </span>
              )}
            </div>

            <h1 className="mt-5 text-2xl font-black leading-10 text-white sm:text-3xl sm:leading-[3.2rem]">
              {productName}
            </h1>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleScrollToComments}
                className="inline-flex items-center gap-2 rounded-full bg-[#FAF9F5] px-4 py-2 text-sm font-extrabold text-[#2D5A3C] shadow-sm transition hover:bg-white"
              >
                <LuMessageSquare className="text-base text-[#3A6B4E]" />
                <span className="text-[14px]">{commentsCount} دیدگاه</span>
                <LuArrowDown className="text-xs" />
              </button>

              <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-[#FAF9F5] backdrop-blur-sm">
                <LuPackage className="text-base" />
                <span>موجودی: {stock} عدد</span>
              </div>
            </div>
          </div>
        </div>

        {/* Pricing details */}
        <div className="p-5 sm:p-7">
          <div className="rounded-[26px] border border-[#2D5A3C]/10 bg-gradient-to-br from-[#FAF9F5] via-white to-[#F4F7F4] p-4 sm:p-6">
            <div className="overflow-hidden rounded-[24px] border border-[#2D5A3C]/15 bg-white shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#2D5A3C]/10 px-5 py-5 sm:px-6">
                <div>
                  <p className="text-xs font-bold tracking-wide text-[#5A685D]">
                    {hasDiscount ? "قیمت با تخفیف" : "قیمت نهایی"}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center gap-3">
                    <span className="text-3xl font-black tracking-tight text-[#232B25] sm:text-4xl">
                      {priceFormatter(finalPrice)}
                    </span>

                    <span className="text-sm font-bold text-[#3A6B4E]">تومان</span>

                    {hasDiscount && (
                      <div className="mr-2 flex items-center gap-2">
                        <span className="text-base font-bold text-[#5A685D]/60 line-through decoration-[#C86D51] decoration-2">
                          {priceFormatter(originalPrice)}
                        </span>
                        {discountPercent > 0 && (
                          <span className="rounded-xl border border-[#C86D51]/30 bg-[#C86D51]/10 px-2.5 py-1 text-xs font-black text-[#C86D51]">
                            {discountPercent}٪-
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <div
                  className={`inline-flex items-center gap-2 rounded-2xl border px-4 py-2.5 text-sm font-extrabold shadow-sm ${
                    isAvailable
                      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                      : "border-rose-200 bg-rose-50 text-rose-800"
                  }`}
                >
                  {isAvailable ? (
                    <LuCircleCheck className="text-base text-emerald-600" />
                  ) : (
                    <LuCircleSlash className="text-base text-rose-600" />
                  )}
                  <span>{isAvailable ? "قابل خرید" : "غیرقابل خرید"}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 px-5 py-5 sm:grid-cols-2 sm:px-6">
                <div className="rounded-2xl border border-[#2D5A3C]/10 bg-gradient-to-br from-white to-[#FAF9F5] p-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#EBF1EC] text-[#2D5A3C]">
                      <LuCircleCheck className="text-xl" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-[#5A685D]">وضعیت محصول</p>
                      <p className="mt-1 text-sm font-black text-[#232B25]">
                        {isActive ? "فعال و آماده فروش" : "غیرفعال"}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-[#2D5A3C]/10 bg-gradient-to-br from-white to-[#FAF9F5] p-4">
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${
                        stock > 0 ? "bg-[#EBF1EC] text-[#2D5A3C]" : "bg-rose-50 text-rose-600"
                      }`}
                    >
                      {stock > 0 ? <LuPackage className="text-xl" /> : <LuCircleSlash className="text-xl" />}
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-[#5A685D]">وضعیت انبار</p>
                      <p className="mt-1 text-sm font-black text-[#232B25]">
                        {stock > 0 ? `${stock} عدد موجود` : "ناموجود"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 border-t border-[#2D5A3C]/10 pt-6">
              <AddToCartLogic productId={product?._id} />
            </div>
          </div>
        </div>
      </section>

      {/* Services guarantees */}
      <div className="mt-6 rounded-[28px] border border-[#2D5A3C]/10 bg-[#FAF9F5] p-5 sm:p-7 shadow-sm">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {services.map((service) => (
            <div
              key={service.title}
              className={`rounded-[22px] border p-4 transition-all duration-300 ${service.wrapperClass}`}
            >
              <div className="flex items-start gap-3">
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl shadow-sm ${service.iconClass}`}
                >
                  {service.icon}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-black text-[#232B25]">{service.title}</p>
                  <p className="mt-1 text-xs leading-5 text-[#5A685D]">{service.desc}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
