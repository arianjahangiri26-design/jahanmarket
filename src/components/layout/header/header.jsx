"use client";

import Link from "next/link";
import { FiMenu, FiShoppingCart } from "react-icons/fi";
import { RiAdminLine } from "react-icons/ri";

import { useMobileMenu } from "@/hooks/useMobileMenu";
import AuthButton from "./AuthButton";
import Navigation from "./navigation/Navigation";
import MobileDrawer from "./mobile-drawer/MobileDrawer";
import SearchBox from "./search-box/SearchBox";
import { useSession } from "next-auth/react";
import AvatarMenu from "./avatar-user/AvatarUser";
import { useCart } from "@/context/cart/CartContext";

const Header = () => {
  const { isOpen: mobileMenuOpen, openMenu, closeMenu } = useMobileMenu();
  const { data: session, status } = useSession();
  const { cart } = useCart();

  const totalItems =
    cart?.items?.reduce((sum, item) => sum + item.quantity, 0) || 0;
  const isAuthenticated = status === "authenticated";

  const isAdmin =
    session?.user?.role?.toLowerCase() === "admin" ||
    session?.user?.isAdmin === true;

  return (
    <>
      {/* Main fixed header */}
      <header className="fixed inset-x-0 top-0 z-50 border-b border-[#3A6B4E]/15 bg-[#FAF9F5]/90 backdrop-blur-xl shadow-sm">
        <div className="container mx-auto flex h-16 items-center justify-between px-4 lg:h-20 lg:px-6">
          <div className="flex flex-1 items-center gap-3 lg:gap-5">
            {/* Mobile menu trigger */}
            <button
              onClick={openMenu}
              className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#3A6B4E]/15 bg-white text-[#5A655C] shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[#3A6B4E]/30 hover:text-[#2D5A3C] active:scale-95 lg:hidden"
              aria-label="باز کردن منو"
            >
              <FiMenu className="h-6 w-6" />
            </button>

            {/* Brand logo */}
            <Link
              href="/"
              className="group flex items-center gap-2 text-xl font-black tracking-tight lg:text-2xl"
            >
              <span className="bg-gradient-to-l from-[#2D5A3C] via-[#3A6B4E] to-[#1E3529] bg-clip-text text-transparent transition-all duration-300 group-hover:brightness-110">
                جهان مارکت
              </span>
              <span className="hidden h-2.5 w-2.5 rounded-full bg-[#C86D51] sm:inline-block" />
            </Link>

            {/* Search component */}
            <SearchBox
              placeholder="جستجو در عرقیات و نوشیدنی‌های طبیعی..."
              onSearch={(query) => {
                console.log("Searching for:", query);
              }}
            />
          </div>

          <div className="flex items-center gap-2.5 lg:gap-3">
            {/* Admin panel link */}
            {isAuthenticated && isAdmin && (
              <Link
                href="/admin"
                className="group flex h-11 items-center justify-center gap-2 rounded-2xl bg-[#16271E] px-4 py-2.5 text-sm font-bold text-[#FAF9F5] shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#1E3529] active:scale-95"
              >
                <RiAdminLine className="h-5 w-5 text-[#78A083] transition-colors duration-300 group-hover:text-[#C86D51]" />
                <span className="hidden sm:inline">پنل مدیریت</span>
              </Link>
            )}

            {/* Auth or avatar menu */}
            {isAuthenticated ? <AvatarMenu /> : <AuthButton />}

            {/* Shopping cart button */}
            <Link
              href="/cart"
              className="group relative flex h-11 w-11 items-center justify-center rounded-2xl border border-[#3A6B4E]/20 bg-white text-[#2D5A3C] shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[#3A6B4E]/40 hover:bg-[#FAF9F5] active:scale-95 sm:h-auto sm:w-auto sm:px-4 sm:py-2.5"
              aria-label="سبد خرید"
            >
              <FiShoppingCart className="h-6 w-6 transition-transform duration-300 group-hover:scale-110" />
              <span className="hidden pr-2 text-sm font-bold sm:inline">
                سبد خرید
              </span>
              {totalItems > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-gradient-to-br from-[#C86D51] to-[#b2573d] px-1 text-[12px] font-black text-white shadow-sm">
                  {totalItems}
                </span>
              )}
            </Link>
          </div>
        </div>
      </header>

      {/* Secondary navigation bar */}
      <div className="pt-16 lg:pt-20">
        <Navigation />
      </div>

      {/* Mobile slide-over drawer */}
      <MobileDrawer isOpen={mobileMenuOpen} onClose={closeMenu} />
    </>
  );
};

export default Header;
