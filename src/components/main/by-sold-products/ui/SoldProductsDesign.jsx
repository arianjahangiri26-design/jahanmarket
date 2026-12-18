"use client";

import { useState } from "react";
import Link from "next/link";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay } from "swiper/modules";
import { LuChevronLeft, LuChevronRight, LuEye, LuLayoutGrid, LuFlame } from "react-icons/lu";

import "swiper/css";
import ProductCard from "../../product/product-card/ProductCard";

export function SoldProductsDesign({ products , loading }) {
  const [swiper, setSwiper] = useState(null);

  const productsLength = products.length;
  const isEmpty = !loading && !productsLength;
  const canNavigate = Boolean(swiper) && productsLength > 5;
  console.log(products);
  
  return (
    <section className="py-10 sm:py-12" dir="rtl">
      <div className="mx-auto max-w-[1550px] px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-[36px] border border-[#2D5A3C]/15 bg-white shadow-sm">
          {/* Top botanical accent */}
          <div className="h-1 bg-gradient-to-r from-[#2D5A3C] via-[#3A6B4E] to-[#C86D51]" />

          <div className="p-5 sm:p-8 lg:p-10">
            {/* Header */}
            <div className="mb-8 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
              <div>
                <div className="mb-4 inline-flex items-center gap-2.5 rounded-full bg-[#EBF1EC] px-4 py-1.5 text-sm font-bold text-[#2D5A3C]">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#2D5A3C] text-[#FAF9F5]">
                    <LuFlame className="text-sm" />
                  </span>
                  پرفروش‌ترین محصولات
                </div>

                <h2 className="text-2xl font-black text-[#232B25] sm:text-3xl">
                  محبوب‌ترین انتخاب‌های سبز شما
                </h2>

                <p className="mt-2 text-sm text-[#5A685D] sm:text-base">
                  محصولات برتر فروشگاه بر اساس میزان استقبال و رضایت خریداران
                </p>
              </div>

              {!isEmpty && (
                <Link
                  href="/products"
                  className="group inline-flex w-fit items-center gap-2 rounded-2xl border border-[#2D5A3C]/15 bg-[#FAF9F5] px-5 py-3 text-sm font-bold text-[#2D5A3C] transition-all hover:border-[#2D5A3C] hover:bg-[#EBF1EC]"
                >
                  <LuEye className="text-lg text-[#3A6B4E]" />
                  مشاهده همه محصولات
                  <LuChevronLeft className="text-lg transition-transform group-hover:-translate-x-1" />
                </Link>
              )}
            </div>

            {/* Content states */}
            {loading ? (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                {Array.from({ length: 5 }).map((_, index) => (
                  <div key={index} className="rounded-[26px] border border-[#2D5A3C]/10 p-4">
                    <div className="aspect-square animate-pulse rounded-[20px] bg-[#EBF1EC]/60" />
                    <div className="mt-4 h-4 animate-pulse rounded-full bg-[#F4F7F4]" />
                    <div className="mt-3 h-3 w-20 animate-pulse rounded-full bg-[#EBF1EC]/50" />
                  </div>
                ))}
              </div>
            ) : isEmpty ? (
              <div className="rounded-[32px] border-2 border-dashed border-[#2D5A3C]/20 bg-[#FAF9F5] px-5 py-16 text-center">
                <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-[#EBF1EC] text-[#2D5A3C]">
                  <LuLayoutGrid className="text-4xl" />
                </div>

                <h3 className="text-xl font-black text-[#232B25] sm:text-2xl">
                  هنوز محصولی برای نمایش وجود ندارد
                </h3>

                <p className="mt-3 text-sm leading-7 text-[#5A685D] sm:text-base">
                  پرفروش‌ترین محصولات پس از دریافت اطلاعات نمایش داده می‌شوند.
                </p>
              </div>
            ) : (
              <div className="relative group/slider mx-1 sm:mx-3">
                <Swiper
                  onSwiper={setSwiper}
                  dir="rtl"
                  modules={[Autoplay]}
                  spaceBetween={24}
                  slidesPerView={2}
                  autoplay={{
                    delay: 5000,
                    disableOnInteraction: false,
                    pauseOnMouseEnter: true,
                  }}
                  breakpoints={{
                    640: { slidesPerView: 3, spaceBetween: 20 },
                    1024: { slidesPerView: 4, spaceBetween: 24 },
                    1440: { slidesPerView: 5, spaceBetween: 28 },
                  }}
                  className="!py-4"
                >
                  {products.map((product, index) => (
                    <SwiperSlide
                      key={product?._id || product?.id || index}
                      className="!h-auto"
                    >
                      <div className="h-full">
                        <ProductCard product={product} />
                      </div>
                    </SwiperSlide>
                  ))}
                </Swiper>

                {/* RTL right button */}
                <button
                  type="button"
                  onClick={() => swiper?.slidePrev()}
                  disabled={!canNavigate}
                  aria-label="قبلی"
                  className="absolute right-0 top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[#2D5A3C]/15 bg-white text-[#2D5A3C] shadow-lg transition-all hover:bg-[#2D5A3C] hover:text-white disabled:pointer-events-none disabled:opacity-0 md:flex"
                >
                  <LuChevronRight className="text-xl" />
                </button>

                {/* RTL left button */}
                <button
                  type="button"
                  onClick={() => swiper?.slideNext()}
                  disabled={!canNavigate}
                  aria-label="بعدی"
                  className="absolute left-0 top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[#2D5A3C]/15 bg-white text-[#2D5A3C] shadow-lg transition-all hover:bg-[#2D5A3C] hover:text-white disabled:pointer-events-none disabled:opacity-0 md:flex"
                >
                  <LuChevronLeft className="text-xl" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
