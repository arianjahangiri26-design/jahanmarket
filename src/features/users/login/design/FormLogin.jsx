import React from "react";
import Link from "next/link";
import { Button } from "@heroui/react";
import {
  LuLeaf,
  LuCircleAlert,
  LuShieldCheck,
  LuUserPlus,
} from "react-icons/lu";
import ControlledInput from "@/shared/form/InputeControler";

// Input styling adapted to the organic herbal palette
const inputClass =
  "w-full px-4 py-3 rounded-xl border border-emerald-900/15 bg-[#FAF9F5]/70 text-[#232B25] placeholder:text-[#5A655C]/60 text-sm focus:outline-none focus:ring-2 focus:ring-[#3A6B4E] focus:border-[#3A6B4E] transition-all duration-200";

const labelClass = "text-sm font-medium text-[#232B25] mb-1.5 block";

export default function Logindesign({
  handelLogin,
  serverError,
  loading = false,
  errors = {},
}) {
  const submitHandler = async (event) => {
    event.preventDefault();
    if (handelLogin) {
      await handelLogin();
    }
  };

  const hasFormErrors = Object.keys(errors || {}).length > 0;

  return (
    <div
      dir="rtl"
      className="flex min-h-screen items-center justify-center p-4 sm:p-6 lg:p-8 bg-gradient-to-br from-[#16271E] via-[#1E3529] to-[#0E1A14] relative overflow-hidden"
    >
      {/* Background ambient lighting for depth */}
      <div className="absolute -top-32 -right-32 w-80 h-80 sm:w-96 sm:h-96 rounded-full bg-[#3A6B4E]/25 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -left-32 w-80 h-80 sm:w-96 sm:h-96 rounded-full bg-[#C86D51]/15 blur-3xl pointer-events-none" />

      {/* Main login card */}
      <div className="relative w-full max-w-md bg-[#FAF9F5]/95 backdrop-blur-xl rounded-3xl p-6 sm:p-8 shadow-[0_20px_50px_rgba(0,0,0,0.35)] border border-[#3A6B4E]/15">
        {/* Brand nature icon */}
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E8F3EB] text-[#2D5A3C] shadow-sm border border-[#3A6B4E]/10">
          <LuLeaf className="w-7 h-7 stroke-[1.8]" />
        </div>

        {/* Card header */}
        <div className="text-center mb-6">
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#232B25] tracking-tight">
            ورود به حساب کاربری
          </h1>
          <p className="mt-1.5 text-xs sm:text-sm text-[#5A655C]">
            نوشیدنی‌ها و عرقیات اصیل و ارگانیک ایرانی
          </p>
        </div>

        <form onSubmit={submitHandler} className="flex flex-col gap-4">
          {/* Server error alert */}
          {serverError && (
            <div className="rounded-xl border border-red-200 bg-red-50/90 p-3 text-xs sm:text-sm text-red-700 animate-fadeIn flex items-center gap-2.5">
              <LuCircleAlert className="w-4 h-4 shrink-0 text-red-600" />
              <span>{serverError}</span>
            </div>
          )}

          {/* Form field validation errors */}
          {hasFormErrors && (
            <div className="rounded-xl border border-amber-200 bg-amber-50/90 p-3 text-xs sm:text-sm text-amber-800 animate-fadeIn">
              <div className="flex items-center gap-2 mb-1.5 font-semibold">
                <LuCircleAlert className="w-4 h-4 shrink-0 text-amber-700" />
                <span>لطفاً خطاهای زیر را برطرف کنید:</span>
              </div>
              <ul className="list-disc pr-6 space-y-1">
                {Object.entries(errors).map(([field, error]) => (
                  <li key={field}>
                    {error?.message || `خطا در فیلد ${field}`}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Identifier input */}
          <ControlledInput
            name="identifier"
            label="شماره موبایل یا ایمیل"
            placeholder="مثال: 09123456789 یا info@example.com"
            className={inputClass}
            labelClass={labelClass}
          />

          {/* Submit button with built-in HeroUI loading state */}
          <Button
            type="submit"
            isLoading={loading}
            className="mt-2 w-full h-12 rounded-xl bg-[#2D5A3C] text-white font-semibold text-sm shadow-md shadow-[#2D5A3C]/30 hover:bg-[#23462F] hover:shadow-lg active:scale-[0.98] transition-all duration-200 disabled:opacity-60"
          >
            {loading ? "در حال ارسال..." : "ارسال کد تایید"}
          </Button>

          {/* Privacy and trust note */}
          <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#5A655C]/80 mt-1">
            <LuShieldCheck className="w-3.5 h-3.5 text-[#3A6B4E] shrink-0" />
            <span>اطلاعات شما در بستری امن و رمزنگاری‌شده نگهداری می‌شود.</span>
          </div>
        </form>

        {/* Register navigation section */}
        <div className="mt-6 border-t border-[#3A6B4E]/15 pt-5">
          <div className="rounded-2xl border border-[#3A6B4E]/15 bg-white/60 p-4 text-center">
            <p className="mb-3 text-xs sm:text-sm text-[#5A655C]">
              هنوز حساب کاربری ندارید؟
            </p>

            <Link
              href="/auth/register"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#2D5A3C]/25 bg-white px-5 py-2.5 text-sm font-bold text-[#2D5A3C] transition-all duration-200 hover:border-[#2D5A3C] hover:bg-[#E8F3EB]/60 hover:shadow-sm active:scale-[0.98]"
            >
              <LuUserPlus className="w-4 h-4" />
              ساخت حساب کاربری جدید
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
