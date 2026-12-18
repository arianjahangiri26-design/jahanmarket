"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  FiMenu,
  FiChevronDown,
  FiArrowLeft,
  FiShoppingBag,
  FiLayers,
  FiActivity,
} from "react-icons/fi";
import {
  Button,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Spinner,
  Card,
} from "@heroui/react";
import { useState } from "react";

import { useNavigationLogic } from "../navigation/navigationLogic";

// Category icon helper matching herbal tints
const CategoryIcon = ({ index }) => {
  const icons = [
    <FiShoppingBag className="h-4 w-4 text-[#2D5A3C]" />,
    <FiLayers className="h-4 w-4 text-[#3A6B4E]" />,
    <FiActivity className="h-4 w-4 text-[#C86D51]" />,
  ];

  return (
    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E8F3EB] transition-colors duration-300 group-hover:bg-[#d6ebd9]">
      {icons[index % icons.length]}
    </div>
  );
};

const Megamenu = () => {
  const { megaLinks, loading } = useNavigationLogic();
  const [isOpen, setIsOpen] = useState(false);

  // Framer-motion entrance variants
  const containerVariants = {
    hidden: { opacity: 0, y: 12 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.35,
        ease: [0.19, 1, 0.22, 1],
        staggerChildren: 0.04,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 8 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
  };

  return (
    <Popover
      placement="bottom-end"
      offset={15}
      onOpenChange={(open) => setIsOpen(open)}
      isOpen={isOpen}
      classNames={{
        content: "border-0 bg-transparent p-0 shadow-none",
      }}
    >
      <PopoverTrigger>
        <Button
          variant="light"
          className={`group h-11 rounded-xl border px-4 font-bold transition-all duration-300 active:scale-95 ${
            isOpen
              ? "border-[#3A6B4E]/30 bg-[#E8F3EB]/60 text-[#2D5A3C]"
              : "border-transparent bg-[#FAF9F5] text-[#232B25] hover:bg-[#E8F3EB]/50"
          }`}
        >
          <FiMenu
            className={`h-5 w-5 transition-transform duration-300 ${
              isOpen
                ? "rotate-90 text-[#2D5A3C]"
                : "text-[#5A655C] group-hover:text-[#2D5A3C]"
            }`}
          />
          <span className="text-sm font-bold">دسته‌بندی محصولات</span>
          <FiChevronDown
            className={`h-4 w-4 text-[#5A655C] transition-transform duration-300 ${
              isOpen ? "rotate-180 text-[#2D5A3C]" : ""
            }`}
          />
        </Button>
      </PopoverTrigger>

      <PopoverContent>
        {isOpen && (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="w-[94vw] max-w-[1050px] overflow-hidden rounded-[26px] border border-[#3A6B4E]/15 bg-white/95 shadow-[0_40px_90px_-24px_rgba(45,90,60,0.2)] backdrop-blur-md"
            dir="rtl"
          >
            <div className="grid grid-cols-12">
              {/* Botanical sidebar spotlight */}
              <div className="relative col-span-3 hidden flex-col justify-between overflow-hidden bg-gradient-to-b from-[#16271E] via-[#1E3529] to-[#0E1A14] p-8 text-[#FAF9F5] lg:flex">
                <div className="absolute inset-0 z-0 bg-gradient-to-tl from-white/5 via-transparent to-transparent" />
                <div className="absolute -right-12 -top-12 h-44 w-44 rounded-full bg-[#3A6B4E]/20 blur-3xl" />
                <div className="absolute -left-12 -bottom-12 h-44 w-44 rounded-full bg-[#C86D51]/15 blur-3xl" />

                <div className="relative z-10">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#3A6B4E]/40 bg-[#3A6B4E]/25 px-3 py-1 text-[10px] font-bold tracking-wider text-[#E8F3EB]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#78A083]" />
                    طبیعی و دست‌چین
                  </span>

                  <h3 className="mt-6 text-2xl font-black leading-tight text-[#FAF9F5]">
                    عصاره اصالت، سلامت و طبیعت
                  </h3>

                  <p className="mt-3 text-xs leading-relaxed text-[#E8F3EB]/80">
                    مجموعه‌ای گلچین‌شده از اصیل‌ترین عرقیات و دمنوش‌های درمانی ایران با ضمانت خلوص ۱۰۰٪.
                  </p>
                </div>

                <Link
                  href="/products"
                  className="relative z-10 flex items-center justify-between rounded-xl border border-white/15 bg-white/10 p-3 text-xs font-bold text-[#FAF9F5] transition-all duration-300 hover:-translate-x-1 hover:bg-white/20"
                >
                  <span>مشاهده همه محصولات</span>
                  <FiArrowLeft className="h-4 w-4" />
                </Link>
              </div>

              {/* Category links listing */}
              <div className="col-span-12 p-6 lg:col-span-9 lg:p-8">
                <div className="mb-6 flex items-center justify-between border-b border-[#E8F3EB] pb-4">
                  <div>
                    <h4 className="text-base font-extrabold text-[#232B25]">
                      لیست دسته‌بندی‌ها
                    </h4>
                    <p className="mt-1 text-[11px] text-[#5A655C]">
                      دسته مورد نظر خود را برای دسترسی سریع به محصولات انتخاب نمایید
                    </p>
                  </div>
                </div>

                {loading ? (
                  <div className="flex h-52 items-center justify-center">
                    <Spinner
                      color="success"
                      size="md"
                      className="text-[#2D5A3C]"
                    />
                  </div>
                ) : (
                  <div className="grid gap-3.5 sm:grid-cols-2 md:grid-cols-3">
                    {megaLinks.map((link, idx) => (
                      <motion.div key={link._id} variants={itemVariants}>
                        <Link
                          href={link.url || `/category/${link.slug}`}
                          className="group block"
                        >
                          <Card
                            shadow="none"
                            className="rounded-xl border border-[#3A6B4E]/10 bg-[#FAF9F5]/70 p-3.5 transition-all duration-300 hover:border-[#3A6B4E]/30 hover:bg-[#E8F3EB]/40 hover:shadow-[0_10px_24px_-14px_rgba(45,90,60,0.15)]"
                          >
                            <div className="flex items-start gap-3">
                              <CategoryIcon index={idx} />

                              <div className="min-w-0 flex-1">
                                <div className="flex items-center justify-between">
                                  <h5 className="truncate pl-2 text-sm font-bold text-[#232B25] transition-colors duration-300 group-hover:text-[#2D5A3C]">
                                    {link.title}
                                  </h5>
                                  <FiArrowLeft className="h-4.5 w-4.5 shrink-0 translate-x-2 transform text-[#5A655C]/50 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:text-[#2D5A3C] group-hover:opacity-100" />
                                </div>

                                {link.description && (
                                  <p className="mt-1 line-clamp-1 text-[11px] leading-relaxed text-[#5A655C] transition-colors duration-300 group-hover:text-[#232B25]">
                                    {link.description}
                                  </p>
                                )}
                              </div>
                            </div>
                          </Card>
                        </Link>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </PopoverContent>
    </Popover>
  );
};

export default Megamenu;
