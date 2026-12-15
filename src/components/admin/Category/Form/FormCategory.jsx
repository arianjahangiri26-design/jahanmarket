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
  FiStar,
  FiAlertTriangle,
} from "react-icons/fi";

/**
 * ✅ فرم Category - فقط UI
 * 
 * @param {function} onSubmit - تابع submit (از Logic)
 * @param {boolean} loading - وضعیت loading
 * @param {object} imageManager - مدیریت تصاویر
 * @param {string} serverError - خطای سرور
 * @param {boolean} isEdit - آیا حالت ویرایش است؟
 */
export default function CategoryForm({
  onSubmit,
  loading = false,
  imageManager,
  serverError = "",
  isEdit = false,
}) {
  const [showLibrary, setShowLibrary] = useState(false);

  const {
    handleSubmit,
    control,
    formState: { errors },
  } = useFormContext();

  const inputClass =
    "min-h-12 w-full rounded-2xl border bg-white px-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400";
  const errorBorderClass = "border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-100";
  const normalBorderClass = "border-slate-200 hover:border-blue-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="w-full space-y-6" dir="rtl">
      {/* خطای سرور */}
      {serverError && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4">
          <div className="flex items-start gap-3">
            <FiAlertTriangle className="mt-0.5 shrink-0 text-red-500" />
            <p className="text-sm text-red-700">{serverError}</p>
          </div>
        </div>
      )}

      <div className="space-y-6 rounded-3xl border border-blue-100 bg-white p-4 shadow-sm sm:p-6">
        {/* هدر */}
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

        {/* نام دسته‌بندی */}
        <Controller
          name="name"
          control={control}
          render={({ field, fieldState }) => (
            <div className="w-full">
              <label htmlFor="name" className="mb-1 block text-sm font-semibold text-slate-700">
                نام دسته‌بندی <span className="text-red-500">*</span>
              </label>
              <input
                id="name"
                type="text"
                {...field}
                value={field.value ?? ""}
                placeholder="مثال: لپ‌تاپ"
                className={`${inputClass} ${fieldState.error ? errorBorderClass : normalBorderClass}`}
              />
              {fieldState.error?.message && (
                <p className="mt-1 text-xs text-red-500">{fieldState.error.message}</p>
              )}
            </div>
          )}
        />

        {/* اسلاگ */}
        <Controller
          name="slug"
          control={control}
          render={({ field, fieldState }) => (
            <div className="w-full">
              <label htmlFor="slug" className="mb-1 block text-sm font-semibold text-slate-700">
                اسلاگ (نام در URL)
              </label>
              <input
                id="slug"
                type="text"
                {...field}
                value={field.value ?? ""}
                placeholder="خالی بگذارید تا خودکار ساخته شود"
                className={`${inputClass} ${fieldState.error ? errorBorderClass : normalBorderClass}`}
              />
              {fieldState.error?.message && (
                <p className="mt-1 text-xs text-red-500">{fieldState.error.message}</p>
              )}
            </div>
          )}
        />

        {/* توضیحات */}
        <Controller
          name="description"
          control={control}
          render={({ field, fieldState }) => (
            <div className="w-full">
              <label htmlFor="description" className="mb-1 block text-sm font-semibold text-slate-700">
                توضیحات
              </label>
              <textarea
                id="description"
                {...field}
                value={field.value ?? ""}
                rows={4}
                placeholder="توضیحات کامل دسته‌بندی..."
                className={`w-full resize-y rounded-2xl border bg-white p-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 ${
                  fieldState.error ? errorBorderClass : normalBorderClass
                }`}
              />
              {fieldState.error?.message && (
                <p className="mt-1 text-xs text-red-500">{fieldState.error.message}</p>
              )}
            </div>
          )}
        />

        {/* تصاویر */}
        <div className="space-y-3">
          <label className="block text-sm font-semibold text-slate-700">تصویر دسته‌بندی</label>

          {/* هشدار تکراری */}
          {imageManager.duplicateWarnings.length > 0 && (
            <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3">
              <FiAlertTriangle className="mt-0.5 shrink-0 text-amber-500" />
              <div className="flex-1 text-xs text-amber-800">
                <p className="mb-1 font-semibold">فایل‌های زیر قبلاً آپلود شده‌اند:</p>
                <ul className="list-disc space-y-0.5 pr-4 text-amber-700">
                  {imageManager.duplicateWarnings.map((name, i) => (
                    <li key={i}>{name}</li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                onClick={imageManager.clearDuplicateWarnings}
                className="shrink-0 text-amber-500 hover:text-amber-700"
              >
                <FiX />
              </button>
            </div>
          )}

          <div className="rounded-2xl border border-dashed border-blue-200 bg-blue-50/30 p-4 space-y-4">
            {/* انتخاب از رایانه */}
            <label className="flex min-h-14 cursor-pointer items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition hover:border-blue-400 hover:text-blue-600">
              <FiImage className="text-lg text-blue-600" />
              <span>انتخاب تصویر از رایانه</span>
              <input
                type="file"
                accept="image/*"
                onChange={imageManager.handleFileSelect}
                className="hidden"
              />
            </label>

            {/* انتخاب از کتابخانه */}
            <button
              type="button"
              onClick={() => setShowLibrary((v) => !v)}
              className="flex w-full items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 transition hover:border-blue-400 hover:text-blue-600"
            >
              <FiDatabase className="text-blue-600" />
              <span>انتخاب از کتابخانه ({imageManager.library.length})</span>
              <FiChevronDown
                className={`mr-auto transition-transform ${showLibrary ? "rotate-180" : ""}`}
              />
            </button>

            {/* کتابخانه تصاویر */}
            {showLibrary && (
              <div className="rounded-2xl border border-slate-200 bg-white p-3">
                {imageManager.libraryLoading ? (
                  <p className="text-center text-xs text-slate-500 py-4">در حال بارگذاری...</p>
                ) : imageManager.library.length === 0 ? (
                  <p className="text-center text-xs text-slate-500 py-4">
                    هیچ تصویری در سرور پیدا نشد
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-2 max-h-64 overflow-y-auto">
                    {imageManager.library.map((imgPath, i) => {
                      const alreadyAdded = imageManager.currentImages.includes(imgPath);
                      return (
                        <button
                          key={i}
                          type="button"
                          onClick={() => !alreadyAdded && imageManager.addFromLibrary(imgPath)}
                          disabled={alreadyAdded}
                          className={`relative h-20 w-20 overflow-hidden rounded-xl border-2 transition ${
                            alreadyAdded
                              ? "border-blue-400 opacity-50 cursor-not-allowed"
                              : "border-slate-200 hover:border-blue-500 cursor-pointer"
                          }`}
                        >
                          <Image src={imgPath} alt="" fill sizes="80px" className="object-cover" />
                          {alreadyAdded && (
                            <div className="absolute inset-0 flex items-center justify-center bg-blue-500/20">
                              <FiCheckCircle className="text-blue-600 text-xl" />
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* نمایش تصاویر انتخاب شده */}
            {imageManager.allImages.length > 0 && (
              <div className="space-y-3 pt-1">
                <p className="text-xs font-bold text-slate-600">
                  تصاویر انتخاب‌شده: ({imageManager.allImages.length})
                </p>
                <div className="flex flex-wrap gap-3">
                  {imageManager.allImages.map(({ src, type }, index) => (
                    <div
                      key={`${type}-${index}`}
                      className="group relative h-28 w-28 overflow-hidden rounded-2xl border-2 border-slate-200 bg-white shadow-sm"
                    >
                      <Image src={src} alt="تصویر" fill sizes="112px" className="object-cover" />

                      {/* دکمه حذف */}
                      <button
                        type="button"
                        onClick={() =>
                          type === "existing"
                            ? imageManager.removeExisting(imageManager.currentImages.indexOf(src))
                            : imageManager.removeNew(imageManager.newPreviews.indexOf(src))
                        }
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

        {/* وضعیت فعال */}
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

      {/* دکمه ثبت */}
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
