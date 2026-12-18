"use client";

import { useState } from "react";
import Image from "next/image";
import { Switch, Button } from "@heroui/react";
import { Controller, useFormContext } from "react-hook-form";
import {
  FiLayers,
  FiImage,
  FiCheckCircle,
  FiDatabase,
  FiChevronDown,
  FiX,
  FiAlertTriangle,
} from "react-icons/fi";

/**
 * Reusable input field component for text/textarea inputs
 */
function FormField({ name, label, placeholder, rows, type = "text", required }) {
  const { control } = useFormContext();

  const inputClass =
    "min-h-12 w-full rounded-2xl border bg-white px-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400";
  const normalBorder =
    "border-slate-200 hover:border-blue-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100";
  const errorBorder = "border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-100";

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <div className="w-full">
          <label htmlFor={name} className="mb-1 block text-sm font-semibold text-slate-700">
            {label} {required && <span className="text-red-500">*</span>}
          </label>
          {rows ? (
            <textarea
              id={name}
              {...field}
              value={field.value ?? ""}
              rows={rows}
              placeholder={placeholder}
              className={`w-full resize-y rounded-2xl border bg-white p-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 ${
                fieldState.error ? errorBorder : normalBorder
              }`}
            />
          ) : (
            <input
              id={name}
              type={type}
              {...field}
              value={field.value ?? ""}
              placeholder={placeholder}
              className={`${inputClass} ${fieldState.error ? errorBorder : normalBorder}`}
            />
          )}
          {fieldState.error?.message && (
            <p className="mt-1 text-xs text-red-500" role="alert">
              {fieldState.error.message}
            </p>
          )}
        </div>
      )}
    />
  );
}

/**
 * Category form UI component
 */
export default function CategoryForm({
  onSubmit,
  loading = false,
  imageManager = {},
  serverError = "",
  isEdit = false,
}) {
  const [showLibrary, setShowLibrary] = useState(false);
  const { handleSubmit, control } = useFormContext();

  // Safely normalize imageManager properties and handlers to prevent undefined crashes
  const library = Array.isArray(imageManager?.library) ? imageManager.library : [];
  const allImages = Array.isArray(imageManager?.allImages) ? imageManager.allImages : [];
  const currentImages = Array.isArray(imageManager?.currentImages) ? imageManager.currentImages : [];
  const newPreviews = Array.isArray(imageManager?.newPreviews) ? imageManager.newPreviews : [];
  const duplicateWarnings = Array.isArray(imageManager?.duplicateWarnings)
    ? imageManager.duplicateWarnings
    : [];

  const handleFileSelect = imageManager?.handleFileSelect || (() => {});
  const clearDuplicateWarnings = imageManager?.clearDuplicateWarnings || (() => {});
  const addFromLibrary = imageManager?.addFromLibrary || (() => {});
  const removeExisting = imageManager?.removeExisting || (() => {});
  const removeNew = imageManager?.removeNew || (() => {});

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="w-full space-y-6" dir="rtl">
      {/* Server error banner */}
      {serverError && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4" role="alert">
          <div className="flex items-start gap-3">
            <FiAlertTriangle className="mt-0.5 shrink-0 text-red-500" />
            <p className="text-sm text-red-700">{serverError}</p>
          </div>
        </div>
      )}

      <div className="space-y-6 rounded-3xl border border-blue-100 bg-white p-4 shadow-sm sm:p-6">
        {/* Header */}
        <div className="flex items-center gap-3 border-b border-slate-100 pb-5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
            <FiLayers className="text-xl" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-slate-800">
              {isEdit ? "ویرایش دسته‌بندی" : "ایجاد دسته‌بندی جدید"}
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              نام، توضیحات و تصویر دسته‌بندی را وارد کنید
            </p>
          </div>
        </div>

        {/* Form fields */}
        <FormField name="name" label="نام دسته‌بندی" placeholder="مثال: لپ‌تاپ" required />
        <FormField
          name="slug"
          label="اسلاگ (نام در URL)"
          placeholder="خالی بگذارید تا خودکار ساخته شود"
        />
        <FormField
          name="description"
          label="توضیحات"
          placeholder="توضیحات کامل دسته‌بندی..."
          rows={4}
        />

        {/* Images section */}
        <div className="space-y-3">
          <label className="block text-sm font-semibold text-slate-700">تصویر دسته‌بندی</label>

          {/* Duplicate warnings */}
          {duplicateWarnings.length > 0 && (
            <div
              className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3"
              role="alert"
            >
              <FiAlertTriangle className="mt-0.5 shrink-0 text-amber-500" />
              <div className="flex-1 text-xs text-amber-800">
                <p className="mb-1 font-semibold">فایل‌های زیر قبلاً آپلود شده‌اند:</p>
                <ul className="list-disc space-y-0.5 pr-4 text-amber-700">
                  {duplicateWarnings.map((name, i) => (
                    <li key={i}>{name}</li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                onClick={clearDuplicateWarnings}
                aria-label="بستن هشدار"
                className="shrink-0 text-amber-500 hover:text-amber-700"
              >
                <FiX />
              </button>
            </div>
          )}

          <div className="space-y-4 rounded-2xl border border-dashed border-blue-200 bg-blue-50/30 p-4">
            {/* Local file picker */}
            <label className="flex min-h-14 cursor-pointer items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition hover:border-blue-400 hover:text-blue-600">
              <FiImage className="text-lg text-blue-600" />
              <span>انتخاب تصویر از رایانه</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                className="sr-only"
              />
            </label>

            {/* Library toggle button */}
            <button
              type="button"
              onClick={() => setShowLibrary((v) => !v)}
              className="flex w-full items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 transition hover:border-blue-400 hover:text-blue-600"
            >
              <FiDatabase className="text-blue-600" />
              <span>انتخاب از کتابخانه ({library.length})</span>
              <FiChevronDown
                className={`mr-auto transition-transform ${showLibrary ? "rotate-180" : ""}`}
              />
            </button>

            {/* Image library modal/dropdown */}
            {showLibrary && (
              <div className="rounded-2xl border border-slate-200 bg-white p-3">
                {imageManager?.libraryLoading ? (
                  <p className="py-4 text-center text-xs text-slate-500">در حال بارگذاری...</p>
                ) : library.length === 0 ? (
                  <p className="py-4 text-center text-xs text-slate-500">
                    هیچ تصویری در سرور پیدا نشد
                  </p>
                ) : (
                  <div className="flex max-h-64 flex-wrap gap-2 overflow-y-auto">
                    {library.map((imgPath, i) => {
                      const alreadyAdded = currentImages.includes(imgPath);
                      return (
                        <button
                          key={i}
                          type="button"
                          onClick={() => !alreadyAdded && addFromLibrary(imgPath)}
                          disabled={alreadyAdded}
                          aria-label={`انتخاب تصویر ${i + 1}`}
                          className={`relative h-20 w-20 overflow-hidden rounded-xl border-2 transition ${
                            alreadyAdded
                              ? "cursor-not-allowed border-blue-400 opacity-50"
                              : "cursor-pointer border-slate-200 hover:border-blue-500"
                          }`}
                        >
                          <Image
                            src={imgPath}
                            alt="تصویر کتابخانه"
                            fill
                            sizes="80px"
                            className="object-cover"
                          />
                          {alreadyAdded && (
                            <div className="absolute inset-0 flex items-center justify-center bg-blue-500/20">
                              <FiCheckCircle className="text-xl text-blue-600" />
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Selected images previews */}
            {allImages.length > 0 && (
              <div className="space-y-3 pt-1">
                <p className="text-xs font-bold text-slate-600">
                  تصاویر انتخاب‌شده: ({allImages.length})
                </p>
                <div className="flex flex-wrap gap-3">
                  {allImages.map(({ src, type }, index) => (
                    <div
                      key={`${type}-${index}`}
                      className="group relative h-28 w-28 overflow-hidden rounded-2xl border-2 border-slate-200 bg-white shadow-sm"
                    >
                      <Image
                        src={src}
                        alt="پیش‌نمایش تصویر"
                        fill
                        sizes="112px"
                        className="object-cover"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          type === "existing"
                            ? removeExisting(currentImages.indexOf(src))
                            : removeNew(newPreviews.indexOf(src))
                        }
                        aria-label="حذف تصویر"
                        className="absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-red-500 text-white shadow transition-transform hover:scale-110 active:scale-90"
                      >
                        <FiX className="text-base" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Active toggle */}
        <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
                <FiCheckCircle />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-slate-800">نمایش دسته‌بندی</p>
                <p className="mt-1 text-xs text-slate-500">
                  دسته‌بندی فعال باشد تا در سایت نمایش داده شود
                </p>
              </div>
            </div>
            <Controller
              name="isActive"
              control={control}
              render={({ field }) => (
                <Switch
                  isSelected={Boolean(field.value)}
                  onValueChange={field.onChange}
                  color="primary"
                />
              )}
            />
          </div>
        </div>
      </div>

      {/* Submit button */}
      <div className="flex justify-stretch sm:justify-end">
        <Button
          type="submit"
          color="primary"
          isLoading={loading}
          disabled={loading}
          className="h-12 w-full rounded-2xl bg-blue-600 px-10 font-bold text-white shadow-lg shadow-blue-100 transition-colors hover:bg-blue-700 sm:w-auto"
        >
          {isEdit ? "ذخیره تغییرات" : "ثبت دسته‌بندی"}
        </Button>
      </div>
    </form>
  );
}
