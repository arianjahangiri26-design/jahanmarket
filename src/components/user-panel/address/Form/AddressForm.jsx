"use client";

import { useId } from "react";
import { useForm } from "react-hook-form";
import { LuLoaderCircle, LuMapPin, LuSave } from "react-icons/lu";

// Keep defaults and field names aligned with the address schema.
const EMPTY_ADDRESS = {
  province: "",
  city: "",
  plaque: "",
  fullAddress: "",
};

const FIELDS = [
  {
    name: "province",
    label: "استان",
    placeholder: "مثلاً تهران",
    autoComplete: "address-level1",
  },
  {
    name: "city",
    label: "شهر",
    placeholder: "مثلاً تهران",
    autoComplete: "address-level2",
  },
  {
    name: "plaque",
    label: "پلاک",
    placeholder: "مثلاً ۱۲ یا ۱۲/ب",
    wide: true,
  },
  {
    name: "fullAddress",
    label: "آدرس کامل",
    placeholder: "خیابان، کوچه، نام ساختمان، طبقه و واحد",
    autoComplete: "street-address",
    wide: true,
    multiline: true,
  },
];

const inputClass =
  "block w-full rounded-xl border bg-white px-3.5 py-3 text-base text-[#232B25] outline-none transition-colors placeholder:text-[#627066] focus:ring-2 sm:text-sm";

function AddressField({ field, id, registration, error }) {
  const { label, placeholder, autoComplete, wide, multiline } = field;
  const Element = multiline ? "textarea" : "input";
  const errorId = `${id}-error`;
  const borderClass = error
    ? "border-red-400 focus:border-red-600 focus:ring-red-500/20"
    : "border-[#D8E3DA] focus:border-[#2D5A3C] focus:ring-[#2D5A3C]/20";

  return (
    <div className={wide ? "min-w-0 sm:col-span-2" : "min-w-0"}>
      <label htmlFor={id} className="mb-2 block text-sm font-bold text-[#232B25]">
        {label}
      </label>

      <Element
        {...registration}
        {...(multiline ? { rows: 4 } : { type: "text" })}
        id={id}
        autoComplete={autoComplete}
        placeholder={placeholder}
        aria-invalid={Boolean(error)}
        aria-describedby={error?.message ? errorId : undefined}
        className={`${inputClass} ${borderClass} ${multiline ? "resize-y leading-7" : ""}`}
      />

      {error?.message && (
        <p id={errorId} className="mt-1.5 text-xs leading-5 text-red-700">
          {error.message}
        </p>
      )}
    </div>
  );
}

export default function AddressForm({
  onSubmit,
  loading = false,
  serverError,
  submitText = "ثبت آدرس",
  defaultValues,
  resolver,
}) {
  const formId = useId();
  const titleId = `${formId}-title`;

  // Use one form instance for values, validation, and submission.
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: { ...EMPTY_ADDRESS, ...defaultValues },
    resolver,
  });

  const isBusy = loading || isSubmitting;

  return (
    <form
      dir="rtl"
      aria-labelledby={titleId}
      aria-busy={isBusy}
      onSubmit={handleSubmit(onSubmit)}
      className="mx-auto w-full max-w-2xl overflow-hidden rounded-3xl border border-[#D8E3DA] bg-white shadow-sm"
    >
      <header className="flex items-center gap-3 border-b border-[#D8E3DA] bg-[#EFF5EF] px-4 py-5 sm:px-7">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#2D5A3C] text-white">
          <LuMapPin aria-hidden="true" className="h-5 w-5" />
        </span>

        <div className="min-w-0">
          <h2 id={titleId} className="text-lg font-extrabold text-[#232B25] sm:text-xl">
            {submitText}
          </h2>
          <p className="mt-1 text-sm leading-6 text-[#5A685D]">
            نشانی محل تحویل سفارش را وارد کنید.
          </p>
        </div>
      </header>

      <div className="space-y-5 p-4 sm:p-7">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
          {FIELDS.map((field) => (
            <AddressField
              key={field.name}
              field={field}
              id={`${formId}-${field.name}`}
              registration={register(field.name)}
              error={errors[field.name]}
            />
          ))}
        </div>

        {serverError && (
          <p
            role="alert"
            className="break-words rounded-xl border border-red-200 bg-red-50 p-3 text-sm leading-6 text-red-800"
          >
            {serverError}
          </p>
        )}

        <button
          type="submit"
          disabled={isBusy}
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#2D5A3C] px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-[#234A30] focus-visible:ring-2 focus-visible:ring-[#2D5A3C] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        >
          {isBusy ? (
            <LuLoaderCircle aria-hidden="true" className="h-4 w-4 motion-safe:animate-spin" />
          ) : (
            <LuSave aria-hidden="true" className="h-4 w-4" />
          )}
          {isBusy ? "در حال ذخیره…" : submitText}
        </button>
      </div>
    </form>
  );
}
