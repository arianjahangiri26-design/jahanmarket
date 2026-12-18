"use client";

import { useState, useMemo, useCallback } from "react";
import Image from "next/image";
import Lightbox from "yet-another-react-lightbox";
import Zoom from "yet-another-react-lightbox/plugins/zoom";
import Thumbnails from "yet-another-react-lightbox/plugins/thumbnails";
import Fullscreen from "yet-another-react-lightbox/plugins/fullscreen";

import "yet-another-react-lightbox/styles.css";
import "yet-another-react-lightbox/plugins/thumbnails.css";

import { FaSearchPlus, FaChevronRight, FaChevronLeft } from "react-icons/fa";

// Extract clean image URL from string or media object
const extractUrl = (item) => {
  if (!item) return null;
  if (typeof item === "string" && item.trim()) return item.trim();
  if (item?.secure_url) return String(item.secure_url).trim();
  if (item?.url) return String(item.url).trim();
  return null;
};

export default function ProductGallery({ images = [], image, title = "محصول" }) {
  // Normalize and deduplicate images list
  const imageList = useMemo(() => {
    const raw = [image, ...(Array.isArray(images) ? images : [])];
    const cleaned = raw.map(extractUrl).filter(Boolean);
    const unique = [...new Set(cleaned)];
    return unique.length > 0 ? unique : ["/file.svg"];
  }, [images, image]);

  const [activeIdx, setActiveIdx] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [touchStartX, setTouchStartX] = useState(null);

  const total = imageList.length;

  // Navigation handlers
  const handleNext = useCallback(
    (e) => {
      e?.stopPropagation();
      setActiveIdx((prev) => (prev + 1) % total);
    },
    [total]
  );

  const handlePrev = useCallback(
    (e) => {
      e?.stopPropagation();
      setActiveIdx((prev) => (prev - 1 + total) % total);
    },
    [total]
  );

  // Swipe gesture for mobile touch support
  const handleTouchStart = (e) => {
    setTouchStartX(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = (e) => {
    if (touchStartX === null) return;
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (diff > 45) handleNext();
    if (diff < -45) handlePrev();
    setTouchStartX(null);
  };

  // Format slides for lightbox
  const slides = useMemo(
    () => imageList.map((src) => ({ src })),
    [imageList]
  );

  return (
    <>
      <div className="sticky top-24 select-none rounded-[26px] border border-stone-200/80 bg-[#FDFDFC] p-3 sm:p-4 shadow-[0_4px_24px_-6px_rgba(35,43,37,0.05)]">
        {/* Main image viewer */}
        <div
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          onClick={() => setIsOpen(true)}
          className="group relative aspect-square w-full cursor-zoom-in overflow-hidden rounded-[20px] bg-gradient-to-b from-[#F7F8F5] via-[#F2F5F0] to-[#E9EFE7]/80"
        >
          {/* Zoom trigger button */}
          <button
            type="button"
            className="absolute left-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-xl bg-white/85 text-[#2D5A3C] shadow-sm backdrop-blur-md transition-all duration-300 hover:scale-105 hover:bg-[#2D5A3C] hover:text-white"
            title="بزرگ‌نمایی تصویر"
            aria-label="بزرگ‌نمایی تصویر"
          >
            <FaSearchPlus className="text-xs" />
          </button>

          {/* Active featured image */}
          <Image
            src={imageList[activeIdx]}
            alt={`${title} - تصویر ${activeIdx + 1}`}
            fill
            priority
            sizes="(max-width: 768px) 100vw, 520px"
            className="object-contain p-4 transition-transform duration-500 ease-out group-hover:scale-105"
          />

          {/* Slider controls (when multiple images exist) */}
          {total > 1 && (
            <>
              <button
                type="button"
                onClick={handlePrev}
                aria-label="تصویر قبلی"
                className="absolute left-3 top-1/2 z-10 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-stone-700 shadow-md backdrop-blur-sm transition-all duration-200 hover:scale-110 hover:bg-[#2D5A3C] hover:text-white sm:opacity-0 sm:group-hover:opacity-100"
              >
                <FaChevronLeft className="text-xs" />
              </button>

              <button
                type="button"
                onClick={handleNext}
                aria-label="تصویر بعدی"
                className="absolute right-3 top-1/2 z-10 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-stone-700 shadow-md backdrop-blur-sm transition-all duration-200 hover:scale-110 hover:bg-[#2D5A3C] hover:text-white sm:opacity-0 sm:group-hover:opacity-100"
              >
                <FaChevronRight className="text-xs" />
              </button>

              {/* Counter indicator */}
              <div className="absolute right-3 top-3 z-10 rounded-full bg-stone-900/65 px-2.5 py-0.5 text-[11px] font-bold text-white backdrop-blur-md">
                {(activeIdx + 1).toLocaleString("fa-IR")} / {total.toLocaleString("fa-IR")}
              </div>
            </>
          )}
        </div>

        {/* Thumbnail ribbon */}
        {total > 1 && (
          <div className="mt-3 flex gap-2.5 overflow-x-auto pb-1 scrollbar-none">
            {imageList.map((img, idx) => (
              <button
                key={`${img}-${idx}`}
                type="button"
                onClick={() => setActiveIdx(idx)}
                aria-label={`انتخاب تصویر ${idx + 1}`}
                className={`relative h-16 w-16 sm:h-[72px] sm:w-[72px] shrink-0 overflow-hidden rounded-[14px] border-2 bg-white transition-all duration-200 ${
                  idx === activeIdx
                    ? "border-[#2D5A3C] ring-2 ring-[#2D5A3C]/20 scale-100"
                    : "border-stone-200/80 opacity-60 hover:opacity-100 hover:border-stone-300"
                }`}
              >
                <Image
                  src={img}
                  alt={`thumbnail-${idx}`}
                  fill
                  sizes="72px"
                  className="object-contain p-1.5"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox viewer */}
      <Lightbox
        open={isOpen}
        close={() => setIsOpen(false)}
        index={activeIdx}
        slides={slides}
        on={{ view: ({ index }) => setActiveIdx(index) }}
        plugins={[Zoom, Thumbnails, Fullscreen]}
        zoom={{ maxZoomPixelRatio: 3, scrollToZoom: true }}
      />
    </>
  );
}
