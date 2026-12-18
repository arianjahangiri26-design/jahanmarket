"use client";

import Link from "next/link";
import { FiUser } from "react-icons/fi";

const AuthButton = () => {
  return (
    <Link
      href="/auth/register"
      className="group hidden items-center gap-2.5 rounded-2xl border border-[#3A6B4E]/15 bg-white px-4 py-2.5 text-sm font-bold text-[#5A655C] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#3A6B4E]/30 hover:bg-[#FAF9F5] hover:text-[#2D5A3C] active:scale-95 lg:flex"
    >
      {/* Icon badge with botanical tone */}
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#1E3529] to-[#2D5A3C] text-white shadow-sm transition-transform duration-300 group-hover:scale-105">
        <FiUser className="h-4.5 w-4.5" />
      </span>
      <span>ورود | ثبت‌نام</span>
    </Link>
  );
};

export default AuthButton;
