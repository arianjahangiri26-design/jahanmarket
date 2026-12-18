import Link from "next/link";
import { LuChevronLeft, LuMessageSquare, LuInfo } from "react-icons/lu";
import ProductInfoCard from "./ProductInfoCard";
import ProductFeatures from "./ProductFeatures";
import ProductGallery from "../ProductGallery/ProductGallery";
import CommentFormLogic from "../../comment/create/CommentFormLogic";
import CommentListLogic from "../../comment/get/CommentLogic";

export default function ProductDetailsView({ product }) {
  // Use real count if available, otherwise fallback to default value
  console.log();
  
  const commentsCount =
    product?.commentsCount || product?.comments?.length || 8;

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#F4F7F4] via-[#FAF9F5] to-[#EBF1EC]/60 py-8 sm:py-10" dir="rtl">
      <div className="container mx-auto max-w-7xl px-4">
        {/* Breadcrumb navigation */}
        <div className="mb-8 flex flex-wrap items-center gap-2 text-sm text-[#5A685D]">
          <Link href="/" className="transition-colors hover:text-[#2D5A3C]">
            خانه
          </Link>

          <LuChevronLeft className="text-xs text-[#2D5A3C]/50" />

          <Link href="/products" className="transition-colors hover:text-[#2D5A3C]">
            محصولات
          </Link>

          <LuChevronLeft className="text-xs text-[#2D5A3C]/50" />

          <span className="font-semibold text-[#232B25]">{product?.name}</span>
        </div>

        {/* Gallery and product main info showcase */}
        <section className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <ProductGallery
              images={product?.images}
              image={product?.imageProduct || product?.image}
              title={product?.name}
            />
          </div>

          <div className="lg:col-span-7">
            <ProductInfoCard product={product} commentsCount={commentsCount} />
          </div>
        </section>

        {/* Description section */}
        <section className="mt-10 overflow-hidden rounded-[32px] border border-[#2D5A3C]/15 bg-white shadow-xl shadow-[#2D5A3C]/5">
          <div className="border-b border-[#2D5A3C]/10 bg-gradient-to-l from-[#EBF1EC]/80 to-white px-5 py-5 sm:px-7">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#EBF1EC] text-[#2D5A3C]">
                <LuInfo className="text-xl" />
              </div>

              <div>
                <h2 className="text-xl font-black text-[#232B25] sm:text-2xl">
                  توضیحات محصول
                </h2>
                <p className="mt-1 text-sm text-[#5A685D]">
                  معرفی کامل و بررسی خلاصه این محصول
                </p>
              </div>
            </div>
          </div>

          <div className="px-5 py-6 sm:px-7 sm:py-7">
            <p className="text-sm leading-8 text-[#5A685D] sm:text-[15px]">
              {product?.description || "توضیحی برای این محصول ثبت نشده است."}
            </p>
          </div>
        </section>

        {/* Features specifications */}
        <ProductFeatures features={product?.features} />

        {/* User reviews and discussions */}
        <section
          id="comments-section"
          className="mt-12 overflow-hidden rounded-[32px] border border-[#2D5A3C]/15 bg-white shadow-xl shadow-[#2D5A3C]/5"
        >
          <div className="border-b border-[#2D5A3C]/10 bg-gradient-to-l from-[#EBF1EC]/80 to-white px-5 py-5 sm:px-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#EBF1EC] text-[#2D5A3C]">
                  <LuMessageSquare className="text-xl" />
                </div>

                <div>
                  <h2 className="text-xl font-black text-[#232B25] sm:text-2xl">
                    دیدگاه کاربران
                  </h2>
                  <p className="mt-1 text-sm text-[#5A685D]">
                    تجربه خرید و نظر کاربران درباره این محصول
                  </p>
                </div>
              </div>

              <div className="rounded-full border border-[#2D5A3C]/20 bg-white px-4 py-2 text-xs font-bold text-[#2D5A3C]">
                {commentsCount} دیدگاه
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 px-5 py-6 xl:grid-cols-12 xl:px-7 xl:py-7">
            <div className="xl:col-span-4">
              <div className="xl:sticky xl:top-24">
                <CommentFormLogic productId={product?._id} />
              </div>
            </div>

            <div className="xl:col-span-8">
              <CommentListLogic productId={product?._id} />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
