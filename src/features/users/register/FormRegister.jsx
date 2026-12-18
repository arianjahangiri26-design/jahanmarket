"use client";

import React from "react";
import Link from "next/link";
import { Button } from "@heroui/react";
import {
  LuLeaf,
  LuShieldCheck,
  LuSparkles,
  LuLock,
  LuCircleAlert,
  LuLogIn,
  LuMail,
  LuSmartphone,
} from "react-icons/lu";
import ControlledInput from "@/shared/form/InputeControler";

// Organic input styles matching the botanical theme
const inputClass =
  "w-full rounded-2xl border border-emerald-900/15 bg-[#FAF9F5]/70 px-4 py-3.5 sm:px-5 sm:py-4 text-sm text-[#232B25] placeholder:text-[#5A655C]/60 outline-none transition-all duration-200 focus:border-[#3A6B4E] focus:bg-white focus:ring-4 focus:ring-[#3A6B4E]/15";

const labelClass = "text-sm font-medium text-[#232B25] mb-1.5 block";

// Trust metric card style
const trustCardClass =
  "rounded-2xl border border-[#3A6B4E]/15 bg-white/70 backdrop-blur-sm px-3 py-4 text-center shadow-sm transition-all duration-200 hover:border-[#3A6B4E]/30";

const trustIconClass = "mx-auto mb-1.5 text-xl text-[#2D5A3C]";

// OTP channel toggle button base class
const otpButtonBaseClass =
  "flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition-all duration-200";

export default function RegisterDesign({
  onSubmit,
  serverError,
  loading = false,
  hasBothContact,
  preferredOtpTarget,
  setPreferredOtpTarget,
  handleSubmit,
}) {
  return (
    <div
      dir="rtl"
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-[#16271E] via-[#1E3529] to-[#0E1A14] px-4 py-8 font-sans sm:px-6 lg:px-8"
    >
      {/* Background ambient lighting for organic depth */}
      <div className="pointer-events-none absolute -top-28 -right-28 h-80 w-80 rounded-full bg-[#3A6B4E]/25 blur-3xl sm:h-96 sm:w-96" />
      <div className="pointer-events-none absolute -bottom-28 -left-28 h-80 w-80 rounded-full bg-[#C86D51]/15 blur-3xl sm:h-96 sm:w-96" />

      <div className="relative w-full max-w-xl">
        {/* Top badge */}
        <div className="mb-5 flex justify-center sm:mb-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#3A6B4E]/30 bg-[#1E3529]/70 px-4 py-2 text-xs font-medium text-[#FAF9F5] shadow-sm backdrop-blur-md">
            <span className="inline-block h-2 w-2 rounded-full bg-[#78A083] animate-pulse" />
            عضویت در خانواده نوشیدنی‌های طبیعی و اصیل
          </div>
        </div>

        {/* Main register card */}
        <div className="rounded-[2.2rem] border border-[#3A6B4E]/20 bg-[#FAF9F5]/95 px-6 py-8 shadow-[0_25px_80px_rgba(0,0,0,0.4)] backdrop-blur-xl sm:px-10 md:px-12 md:py-10">
          {/* Header section */}
          <div className="mb-7 text-center sm:mb-8">
            <div className="mx-auto mb-4 flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-2xl bg-[#E8F3EB] text-[#2D5A3C] shadow-sm border border-[#3A6B4E]/15">
              <LuLeaf className="text-3xl sm:text-4xl stroke-[1.8]" />
            </div>

            <h1 className="mb-2 text-2xl font-black tracking-tight text-[#232B25] sm:text-3xl">
              ساخت حساب کاربری
            </h1>

            <p className="mx-auto max-w-sm text-xs leading-6 text-[#5A655C] sm:text-sm">
              اطلاعات شما محفوظ می‌ماند و صرفاً جهت ثبت سفارش و دریافت کد تأیید است.
            </p>
          </div>

          {/* Value propositions / Trust cards */}
          <div className="mb-7 grid grid-cols-3 gap-3 text-xs text-[#5A655C] sm:mb-8 sm:gap-4">
            <div className={trustCardClass}>
              <LuLock className={trustIconClass} />
              <div className="text-xs sm:text-sm font-bold text-[#232B25]">امن و محرمانه</div>
            </div>

            <div className={trustCardClass}>
              <LuSparkles className={trustIconClass} />
              <div className="text-xs sm:text-sm font-bold text-[#232B25]">طبیعی و خالص</div>
            </div>

            <div className={trustCardClass}>
              <LuShieldCheck className={trustIconClass} />
              <div className="text-xs sm:text-sm font-bold text-[#232B25]">ضمانت اصالت</div>
            </div>
          </div>

          {/* Server error feedback */}
          {serverError && (
            <div className="mb-6 rounded-xl border border-red-200 bg-red-50/90 px-4 py-3 text-xs sm:text-sm text-red-700 animate-fadeIn flex items-center gap-2.5">
              <LuCircleAlert className="w-4 h-4 shrink-0 text-red-600" />
              <span>{serverError}</span>
            </div>
          )}

          {/* Registration form */}
          <form
            onSubmit={handleSubmit ? handleSubmit(onSubmit) : onSubmit}
            className="flex flex-col gap-6"
          >
            <div className="flex flex-col gap-4">
              <ControlledInput
                name="name"
                label="نام و نام خانوادگی"
                placeholder="مثال: سهراب سپهری"
                className={inputClass}
                labelClass={labelClass}
              />

              <ControlledInput
                name="email"
                label="ایمیل"
                type="email"
                placeholder="example@mail.com"
                className={inputClass}
                labelClass={labelClass}
              />

              <ControlledInput
                name="phoneNumber"
                label="شماره موبایل"
                type="tel"
                placeholder="09123456789"
                className={inputClass}
                labelClass={labelClass}
              />
            </div>

            {/* OTP dispatch target choice (if both email and phone provided) */}
            {hasBothContact && (
              <div className="rounded-2xl border border-[#3A6B4E]/15 bg-[#E8F3EB]/40 p-4 sm:p-5">
                <p className="mb-3 text-xs sm:text-sm font-semibold text-[#232B25]">
                  کد تأیید به کجا ارسال شود؟
                </p>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setPreferredOtpTarget("email")}
                    className={`${otpButtonBaseClass} ${
                      preferredOtpTarget === "email"
                        ? "border-[#2D5A3C] bg-[#2D5A3C] text-white shadow-md shadow-[#2D5A3C]/20"
                        : "border-[#3A6B4E]/20 bg-white text-[#5A655C] hover:border-[#3A6B4E] hover:text-[#232B25]"
                    }`}
                  >
                    <LuMail className="text-base" />
                    ایمیل
                  </button>

                  <button
                    type="button"
                    onClick={() => setPreferredOtpTarget("phone")}
                    className={`${otpButtonBaseClass} ${
                      preferredOtpTarget === "phone"
                        ? "border-[#2D5A3C] bg-[#2D5A3C] text-white shadow-md shadow-[#2D5A3C]/20"
                        : "border-[#3A6B4E]/20 bg-white text-[#5A655C] hover:border-[#3A6B4E] hover:text-[#232B25]"
                    }`}
                  >
                    <LuSmartphone className="text-base" />
                    پیامک موبایل
                  </button>
                </div>
              </div>
            )}

            {/* Submit button with HeroUI loading state */}
            <Button
              type="submit"
              isLoading={loading}
              className="w-full h-13 rounded-2xl bg-[#2D5A3C] px-6 py-4 text-base sm:text-lg font-bold text-white shadow-lg shadow-[#2D5A3C]/30 transition-all duration-200 hover:bg-[#23462F] hover:shadow-xl active:scale-[0.98] disabled:opacity-60"
            >
              {loading ? "در حال ثبت اطلاعات..." : "ادامه و دریافت کد تایید"}
            </Button>
          </form>

          {/* Already have an account link */}
          <div className="mt-7 border-t border-[#3A6B4E]/15 pt-6 sm:mt-8">
            <div className="rounded-2xl border border-[#3A6B4E]/15 bg-white/60 p-4 sm:p-5 text-center">
              <p className="mb-3 text-xs sm:text-sm text-[#5A655C]">
                قبلاً در وب‌سایت حساب کاربری داشته‌اید؟
              </p>

              <Link
                href="/auth/login"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#2D5A3C]/25 bg-white px-6 py-3 text-sm font-bold text-[#2D5A3C] transition-all duration-200 hover:border-[#2D5A3C] hover:bg-[#E8F3EB]/50 hover:shadow-sm sm:w-auto"
              >
                <LuLogIn className="text-base" />
                ورود به حساب کاربری
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
