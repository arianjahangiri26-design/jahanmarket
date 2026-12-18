"use client";

import { useId } from "react";
import {
  LuCheck,
  LuCircleAlert,
  LuLoaderCircle,
  LuMail,
  LuPhone,
  LuSave,
  LuUserRound,
} from "react-icons/lu";
import useEditProfile from "./EditeInformation";
 
const FIELDS = [
  {
    name: "name",
    label: "نام و نام خانوادگی",
    placeholder: "مثلاً علی رضایی",
    autoComplete: "name",
    icon: LuUserRound,
    wide: true,
    rules: {
      setValueAs: (value) => value.trim(),
      required: "نام و نام خانوادگی را وارد کنید.",
    },
  },
  {
    name: "email",
    label: "ایمیل",
    placeholder: "name@example.com",
    type: "email",
    autoComplete: "email",
    dir: "ltr",
    icon: LuMail,
    rules: {
      setValueAs: (value) => value.trim(),
      required: "ایمیل را وارد کنید.",
      pattern: {
        value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        message: "یک آدرس ایمیل معتبر وارد کنید.",
      },
    },
  },
  {
    name: "phoneNumber",
    label: "شماره موبایل",
    placeholder: "09123456789",
    type: "tel",
    inputMode: "tel",
    autoComplete: "tel",
    dir: "ltr",
    icon: LuPhone,
    rules: {
      required: "شماره موبایل را وارد کنید.",
      validate: (value) =>
        /^(?:[0۰٠]|[+＋]?[9۹٩][8۸٨])[9۹٩][0-9۰-۹٠-٩]{9}$/.test(
          value.trim().replace(/[\s-]+/g, ""),
        ) || "شماره موبایل ایران را مثل ۰۹۱۲۳۴۵۶۷۸۹ وارد کنید.",
    },
  },
];

function ProfileField({ field, id, register, error }) {
  const Icon = field.icon;
  const errorId = `${id}-error`;

  return (
    <div className={field.wide ? "min-w-0 sm:col-span-2" : "min-w-0"}>
      <label htmlFor={id} className="mb-2 block text-sm font-bold text-[#232B25]">
        {field.label}
      </label>

      <div className="relative">
        <Icon
          aria-hidden="true"
          className="pointer-events-none absolute inset-s-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#54715C]"
        />

        <input
          {...register(field.name, field.rules)}
          id={id}
          type={field.type ?? "text"}
          inputMode={field.inputMode}
          autoComplete={field.autoComplete}
          placeholder={field.placeholder}
          dir={field.dir}
          aria-required="true"
          aria-invalid={Boolean(error)}
          aria-describedby={error?.message ? errorId : undefined}
          className={`min-h-12 w-full rounded-xl border bg-[#FAFCFA] px-3.5 py-3 text-base text-[#232B25] outline-none transition-colors placeholder:text-slate-500 focus:ring-2 disabled:opacity-70 sm:text-sm ${
            field.dir === "ltr" ? "pr-10 text-left" : "ps-10 text-start"
          } ${
            error
              ? "border-red-400 focus:border-red-600 focus:ring-red-500/20"
              : "border-[#D8E3DA] focus:border-[#2D5A3C] focus:ring-[#2D5A3C]/20"
          }`}
        />
      </div>

      {error?.message && (
        <p id={errorId} className="mt-1.5 text-xs leading-5 text-red-700">
          {error.message}
        </p>
      )}
    </div>
  );
}

export default function EditPhoneUI() {
  const id = useId();
  const titleId = `${id}-title`;
  const {
    register,
    errors,
    isDirty,
    isSubmitting,
    loadState,
    feedback,
    retry,
    clearFeedback,
    onSubmit,
  } = useEditProfile();

  const isLoading = loadState.status === "loading";
  const FeedbackIcon = feedback?.type === "error" ? LuCircleAlert : LuCheck;

  return (
    <section
      dir="rtl"
      aria-labelledby={titleId}
      className="mx-auto w-full max-w-3xl overflow-hidden rounded-3xl border border-[#D8E3DA] bg-white shadow-sm"
    >
      <header className="flex items-center gap-4 border-b border-[#D8E3DA] bg-gradient-to-l from-[#EAF2EC] to-[#FAF9F5] px-4 py-5 sm:px-7 sm:py-6">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#2D5A3C] text-white">
          <LuUserRound aria-hidden="true" className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <h2 id={titleId} className="text-lg font-extrabold text-[#232B25] sm:text-xl">
            ویرایش پروفایل
          </h2>
          <p className="mt-1 text-sm leading-6 text-[#5A685D]">
            نام، ایمیل و شماره موبایل حساب کاربری‌تان را به‌روزرسانی کنید.
          </p>
        </div>
      </header>

      <div className="p-4 sm:p-7">
        {isLoading ? (
          <p role="status" className="flex items-center gap-2 text-sm text-[#5A685D]">
            <LuLoaderCircle aria-hidden="true" className="h-4 w-4 motion-safe:animate-spin" />
            در حال دریافت اطلاعات پروفایل…
          </p>
        ) : loadState.status === "error" ? (
          <div className="space-y-3">
            <p role="alert" className="text-sm leading-6 text-red-700">
              {loadState.message}
            </p>
            <button
              type="button"
              onClick={retry}
              className="min-h-11 rounded-xl border border-[#D8E3DA] px-4 text-sm font-bold text-[#2D5A3C] hover:bg-[#EFF5EF]"
            >
              تلاش دوباره
            </button>
          </div>
        ) : (
          <form
            noValidate
            aria-busy={isSubmitting}
            onSubmit={onSubmit}
            onChange={feedback ? clearFeedback : undefined}
            className="space-y-5"
          >
            {/* Lock the fields while the update is in flight. */}
            <fieldset disabled={isSubmitting} className="grid min-w-0 gap-4 sm:grid-cols-2 sm:gap-5">
              {FIELDS.map((field) => (
                <ProfileField
                  key={field.name}
                  field={field}
                  id={`${id}-${field.name}`}
                  register={register}
                  error={errors[field.name]}
                />
              ))}
            </fieldset>

            {feedback && (
              <div
                role={feedback.type === "error" ? "alert" : "status"}
                className={`flex items-start gap-2 rounded-xl border p-3 text-sm leading-6 ${
                  feedback.type === "error"
                    ? "border-red-200 bg-red-50 text-red-800"
                    : "border-emerald-200 bg-emerald-50 text-emerald-800"
                }`}
              >
                <FeedbackIcon aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0" />
                <p className="min-w-0 break-words">{feedback.message}</p>
              </div>
            )}

            <div className="flex justify-end border-t border-[#E6EEE7] pt-4">
              <button
                type="submit"
                disabled={!isDirty || isSubmitting}
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#2D5A3C] px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-[#234A30] focus-visible:ring-2 focus-visible:ring-[#2D5A3C] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                {isSubmitting ? (
                  <LuLoaderCircle aria-hidden="true" className="h-4 w-4 motion-safe:animate-spin" />
                ) : (
                  <LuSave aria-hidden="true" className="h-4 w-4" />
                )}
                {isSubmitting ? "در حال ذخیره…" : "ذخیره تغییرات"}
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
