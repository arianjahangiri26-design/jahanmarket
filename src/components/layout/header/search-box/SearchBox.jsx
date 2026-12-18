"use client";

import { FiSearch, FiX } from "react-icons/fi";
import { useSearchBox } from "./searchBoxLogic";

const SearchBox = ({
  placeholder = "جستجو در عرقیات، دمنوش‌ها و گیاهان دارویی...",
  onSearch,
}) => {
  const {
    searchQuery,
    isMobileSearchOpen,
    handleSearch,
    handleInputChange,
    handleMobileSearchToggle,
    closeMobileSearch,
    clearSearch,
  } = useSearchBox(onSearch);

  return (
    <>
      {/* Desktop search field */}
      <div className="hidden flex-1 lg:block lg:max-w-2xl">
        <form onSubmit={handleSearch} className="group relative" role="search">
          <div className="pointer-events-none absolute inset-y-0 right-4 flex items-center">
            <FiSearch className="h-5 w-5 text-[#5A655C] transition-colors duration-300 group-focus-within:text-[#2D5A3C]" />
          </div>

          <input
            type="search"
            value={searchQuery}
            onChange={handleInputChange}
            placeholder={placeholder}
            autoComplete="off"
            enterKeyHint="search"
            className="w-full rounded-2xl border border-[#3A6B4E]/15 bg-white py-3.5 pr-12 pl-12 text-sm font-medium text-[#232B25] outline-none transition-all duration-300 placeholder:text-[#5A655C]/60 focus:border-[#3A6B4E] focus:bg-white focus:ring-4 focus:ring-[#3A6B4E]/15"
            aria-label="جستجو در محصولات طبیعی"
          />

          {searchQuery && (
            <button
              type="button"
              onClick={clearSearch}
              className="absolute inset-y-0 left-3 flex items-center rounded-xl px-2 text-[#5A655C] transition-colors hover:text-[#2D5A3C]"
              aria-label="پاک کردن عبارت جستجو"
            >
              <FiX className="h-5 w-5" />
            </button>
          )}
        </form>
      </div>

      {/* Mobile search trigger button */}
      <button
        type="button"
        onClick={handleMobileSearchToggle}
        className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#3A6B4E]/15 bg-white text-[#5A655C] shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[#3A6B4E]/30 hover:text-[#2D5A3C] active:scale-95 lg:hidden"
        aria-label="باز کردن جستجو"
        aria-expanded={isMobileSearchOpen}
      >
        <FiSearch className="h-6 w-6" />
      </button>

      {/* Mobile search drawer overlay */}
      {isMobileSearchOpen && (
        <>
          <button
            type="button"
            className="fixed inset-0 z-40 cursor-default bg-[#0E1A14]/40 backdrop-blur-[2px] lg:hidden"
            onClick={closeMobileSearch}
            aria-label="بستن جستجو"
          />

          <div className="fixed inset-x-0 top-0 z-50 border-b border-[#3A6B4E]/15 bg-white/95 p-4 shadow-lg backdrop-blur-xl lg:hidden">
            <form onSubmit={handleSearch} className="relative" role="search">
              <button
                type="button"
                onClick={closeMobileSearch}
                className="absolute left-3 top-1/2 -translate-y-1/2 rounded-xl p-1.5 text-[#5A655C] transition-all duration-200 hover:bg-[#FAF9F5] hover:text-[#232B25]"
                aria-label="بستن"
              >
                <FiX className="h-5 w-5" />
              </button>

              <div className="pointer-events-none absolute inset-y-0 right-4 flex items-center">
                <FiSearch className="h-5 w-5 text-[#5A655C]" />
              </div>

              <input
                type="search"
                value={searchQuery}
                onChange={handleInputChange}
                placeholder={placeholder}
                autoComplete="off"
                enterKeyHint="search"
                autoFocus
                className="w-full rounded-2xl border border-[#3A6B4E]/20 bg-[#FAF9F5] py-3.5 pr-12 pl-12 text-sm font-medium text-[#232B25] outline-none transition-all duration-300 placeholder:text-[#5A655C]/60 focus:border-[#3A6B4E] focus:bg-white focus:ring-4 focus:ring-[#3A6B4E]/15"
                aria-label="جستجو در محصولات طبیعی"
              />
            </form>
          </div>
        </>
      )}
    </>
  );
};

export default SearchBox;
