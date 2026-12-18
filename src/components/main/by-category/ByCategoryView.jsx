import Link from "next/link";
import { LuEye, LuChevronLeft, LuLayoutGrid, LuPackage } from "react-icons/lu";

export default function ByCategoryView({ categories }) {
  return (
    <section className="relative bg-transparent py-16 md:py-20" dir="rtl">
      <div className="mx-auto max-w-[1550px] px-4 sm:px-6">
        {/* Header section */}
        <div className="mb-12 flex flex-col gap-6 md:mb-16 md:flex-row md:items-end md:justify-between">
          <div className="max-w-3xl">
            <div className="mb-4 inline-flex items-center gap-3 rounded-full border border-[#2D5A3C]/15 bg-[#EBF1EC] px-5 py-2 text-sm font-bold text-[#2D5A3C] shadow-sm">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#2D5A3C] text-[#FAF9F5]">
                <LuLayoutGrid className="text-base" />
              </span>
              دسته‌بندی محصولات
            </div>
            <h2 className="text-2xl font-black text-[#232B25] sm:text-3xl">
              تنوع طبیعت در دستان شما
            </h2>
          </div>

          <div>
            <Link
              href="/categories"
              className="group inline-flex items-center justify-center gap-3 rounded-2xl border border-[#2D5A3C]/15 bg-white px-7 py-3.5 text-base font-bold text-[#2D5A3C] shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[#2D5A3C] hover:bg-[#EBF1EC] hover:shadow-[0_14px_30px_-15px_rgba(45,90,60,0.2)] active:scale-[0.98]"
            >
              <LuEye className="text-xl text-[#3A6B4E]" />
              <span>مشاهده همه دسته‌ها</span>
              <LuChevronLeft className="text-xl transition-transform duration-300 group-hover:-translate-x-1 text-[#2D5A3C]" />
            </Link>
          </div>
        </div>

        {/* Ambient promotional banner */}
        <div className="relative mb-14 overflow-hidden rounded-[32px] border border-[#2D5A3C]/15 bg-[linear-gradient(135deg,#FAF9F5_0%,#F4F7F4_50%,#EBF1EC_100%)] px-8 py-10 shadow-[0_16px_40px_-25px_rgba(45,90,60,0.15)]">
          <div className="pointer-events-none absolute -right-10 top-1/2 h-32 w-32 -translate-y-1/2 rounded-full bg-[#2D5A3C]/10 blur-3xl" />
          <div className="pointer-events-none absolute -left-12 top-0 h-32 w-32 rounded-full bg-[#C86D51]/10 blur-3xl" />

          <p className="relative z-10 flex flex-wrap items-center justify-center gap-4 text-center text-2xl font-black text-[#2D5A3C] md:text-3xl">
            <span className="text-3xl text-[#3A6B4E]">
              <LuPackage />
            </span>
            <span>تنوع محصولات گیاهی و طبیعی ما رو دیدی؟</span>
          </p>
        </div>

        {/* Categories grid */}
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:gap-7 lg:grid-cols-4 xl:grid-cols-6">
          {categories.map((cat) => (
            <Link
              key={cat._id}
              href={`/${cat.slug}`}
              className="group relative overflow-visible rounded-[30px] border border-[#2D5A3C]/10 bg-white p-5 shadow-sm transition-all duration-500 hover:-translate-y-2 hover:border-[#2D5A3C]/35 hover:bg-gradient-to-b hover:from-white hover:to-[#FAF9F5] hover:shadow-[0_20px_45px_-18px_rgba(45,90,60,0.18)]"
            >
              <div className="pointer-events-none absolute inset-0 rounded-[30px] bg-gradient-to-b from-transparent to-[#2D5A3C]/5 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

              <div className="relative z-10 flex flex-col items-center text-center">
                {/* Category image thumbnail */}
                <div className="relative mb-5 flex h-32 w-32 items-center justify-center rounded-full border border-[#2D5A3C]/10 bg-[#FAF9F5] p-2 shadow-inner transition-all duration-500 group-hover:scale-105 group-hover:border-[#2D5A3C]/30 group-hover:bg-white group-hover:shadow-[0_12px_25px_-14px_rgba(45,90,60,0.2)]">
                  {cat.image ? (
                    <img
                      src={cat.image}
                      alt={cat.name}
                      loading="lazy"
                      className="h-[80%] w-[80%] object-contain transition-all duration-500 ease-out group-hover:scale-110"
                    />
                  ) : (
                    <span className="text-xs font-bold text-[#5A685D]">
                      بدون تصویر
                    </span>
                  )}
                </div>

                {/* Category title */}
                <h3 className="min-h-[48px] line-clamp-2 text-base font-bold leading-6 text-[#232B25] transition-colors duration-300 group-hover:text-[#2D5A3C]">
                  {cat.name}
                </h3>

                {/* Explore callout */}
                <p className="mt-2 text-xs font-semibold text-[#5A685D] transition-colors duration-300 group-hover:text-[#3A6B4E]">
                  مشاهده محصولات
                </p>

                {/* Botanical underline indicator */}
                <span className="mt-4 h-1 w-6 rounded-full bg-[#EBF1EC] transition-all duration-500 group-hover:w-14 group-hover:bg-[#2D5A3C]" />
              </div>
            </Link>
          ))}
        </div>

        {/* Empty state fallback */}
        {categories.length === 0 && (
          <div className="rounded-[36px] border-2 border-dashed border-[#2D5A3C]/20 bg-[#FAF9F5] px-8 py-20 text-center">
            <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-[#EBF1EC] text-[#2D5A3C] shadow-sm">
              <LuLayoutGrid className="text-4xl" />
            </div>

            <h3 className="text-2xl font-black text-[#232B25]">
              هنوز دسته‌بندی‌ای ثبت نشده
            </h3>

            <p className="mx-auto mt-3 max-w-md text-sm text-[#5A685D]">
              بعد از افزودن دسته‌بندی‌ها در پنل مدیریت، این بخش به‌صورت خودکار با
              ظاهری جذاب نمایش داده خواهد شد.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
