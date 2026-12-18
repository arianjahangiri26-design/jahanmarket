"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { FiChevronLeft, FiMapPin, FiX } from "react-icons/fi";

import { useNavigationLogic } from "../navigation/navigationLogic";

const MobileDrawer = ({ isOpen, onClose }) => {
  const { menus } = useNavigationLogic();

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 z-40 bg-[#0E1A14]/40 backdrop-blur-[3px] lg:hidden"
            onClick={onClose}
            aria-hidden="true"
          />

          {/* Drawer sidebar */}
          <motion.aside
            initial={{ x: -320 }}
            animate={{ x: 0 }}
            exit={{ x: -320 }}
            transition={{ type: "spring", stiffness: 260, damping: 28 }}
            className="fixed left-0 top-0 z-50 flex h-full w-[86vw] max-w-sm flex-col border-r border-[#3A6B4E]/15 bg-gradient-to-b from-[#FAF9F5] via-white to-[#FAF9F5] shadow-[18px_0_55px_-28px_rgba(0,0,0,0.3)] lg:hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#3A6B4E]/15 px-4 py-4">
              <div>
                <p className="text-xs font-bold text-[#2D5A3C]">نوشیدنی‌های طبیعی</p>
                <h3 className="mt-1 text-lg font-black text-[#232B25]">
                  منوی دسته‌بندی
                </h3>
              </div>

              <button
                onClick={onClose}
                className="flex h-10 w-10 items-center justify-center rounded-2xl border border-[#3A6B4E]/15 bg-white text-[#5A655C] shadow-sm transition-all duration-200 hover:border-[#3A6B4E]/30 hover:text-[#2D5A3C] active:scale-95"
                aria-label="بستن"
              >
                <FiX className="h-5 w-5" />
              </button>
            </div>

            {/* Content links */}
            <div className="flex-1 overflow-y-auto px-4 py-5">
              {/* Highlight banner */}
              <div className="mb-5 rounded-[24px] border border-[#3A6B4E]/20 bg-gradient-to-br from-[#1E3529] to-[#0E1A14] p-4 text-[#FAF9F5] shadow-md shadow-[#2D5A3C]/15">
                <p className="text-xs leading-6 text-[#E8F3EB]/90">
                  سریع و راحت بین عرقیات، دمنوش‌ها و اکسیرهای سنتی دست‌چین جابه‌جا شوید.
                </p>
              </div>

              {/* Navigation list */}
              <div className="space-y-2">
                {menus.map((link) => (
                  <Link
                    key={link._id}
                    href={link.url || `/category/${link.slug}`}
                    onClick={onClose}
                    className="group flex items-center justify-between rounded-2xl border border-[#3A6B4E]/10 bg-white px-4 py-3.5 font-bold text-[#5A655C] shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[#3A6B4E]/30 hover:bg-[#FAF9F5] hover:text-[#2D5A3C]"
                  >
                    <span>{link.title}</span>
                    <FiChevronLeft className="h-4 w-4 text-[#5A655C] transition-all duration-300 group-hover:-translate-x-1 group-hover:text-[#2D5A3C]" />
                  </Link>
                ))}
              </div>

              {/* Location delivery card */}
              <div className="mt-6 rounded-[24px] border border-[#3A6B4E]/15 bg-[#E8F3EB]/40 p-4 shadow-sm">
                <div className="flex items-center gap-2 text-[#232B25]">
                  <FiMapPin className="h-4 w-4 text-[#2D5A3C]" />
                  <span className="font-bold text-sm">ارسال به سراسر کشور</span>
                </div>
                <p className="mt-2 text-xs leading-6 text-[#5A655C]">
                  برای نمایش زمان تحویل عرقیات تازه، استان و آدرس خود را انتخاب کنید.
                </p>
              </div>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};

export default MobileDrawer;
