'use client';

import React, { useState, useId, memo } from 'react';
import Image from 'next/image';
import {
  FiBox,
  FiDollarSign,
  FiLayers,
  FiImage,
  FiCheckCircle,
  FiChevronDown,
  FiPlus,
  FiTrash2,
  FiList,
  FiX,
  FiStar,
  FiAlertTriangle,
  FiDatabase,
  FiTag,
  FiPackage,
} from 'react-icons/fi';
import { Controller, useFormContext, useFieldArray } from 'react-hook-form';
import { Switch, Button } from '@heroui/react';
import ControlledInput from '@/shared/form/InputeControler';

// ============================================================================
// STYLES & CONSTANTS
// ============================================================================

const BASE_INPUT_CLASSES =
  'min-h-12 rounded-2xl border border-slate-200 bg-white shadow-none transition-colors hover:border-blue-400 focus-within:border-blue-500';

const BASE_TEXTAREA_CLASSES =
  'w-full resize-y rounded-2xl border bg-white p-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400';

const ERROR_INPUT_CLASSES = 'border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-100';
const NORMAL_INPUT_CLASSES = 'border-slate-200 hover:border-blue-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100';

// ============================================================================
// SUB-COMPONENTS
// ============================================================================

const FormErrorAlert = memo(function FormErrorAlert({ message }) {
  if (!message) return null;

  return (
    <div className="rounded-2xl border border-red-200 bg-red-50 p-4">
      <div className="flex items-start gap-3">
        <FiAlertTriangle className="mt-0.5 shrink-0 text-red-500" />
        <p className="text-sm font-medium text-red-700">{message}</p>
      </div>
    </div>
  );
});

const BasicInfoSection = memo(function BasicInfoSection({ control }) {
  const descId = useId();

  return (
    <div className="space-y-5">
      <ControlledInput
        control={control}
        name="name"
        label="نام محصول"
        placeholder="مثال: لپ‌تاپ ایسوس مدل TUF Gaming"
        className={BASE_INPUT_CLASSES}
        startContent={<FiBox className="text-slate-400" />}
      />

      <ControlledInput
        control={control}
        name="slug"
        label="اسلاگ (URL)"
        placeholder="در صورت خالی ماندن به‌صورت خودکار ساخته می‌شود"
        className={BASE_INPUT_CLASSES}
        startContent={<FiTag className="text-slate-400" />}
      />

      <ControlledInput
        control={control}
        name="summary"
        label="خلاصه محصول"
        placeholder="توضیح کوتاه درباره محصول (اختیاری)"
        className={BASE_INPUT_CLASSES}
        startContent={<FiList className="text-slate-400" />}
      />

      <Controller
        name="description"
        control={control}
        defaultValue=""
        render={({ field, fieldState }) => (
          <div className="w-full">
            <label htmlFor={descId} className="mb-1 block text-sm font-semibold text-slate-700">
              توضیحات کامل محصول <span className="text-red-500">*</span>
            </label>
            <textarea
              id={descId}
              {...field}
              value={field.value ?? ''}
              rows={5}
              placeholder="توضیحات جامع محصول را وارد کنید..."
              className={`${BASE_TEXTAREA_CLASSES} ${
                fieldState?.error ? ERROR_INPUT_CLASSES : NORMAL_INPUT_CLASSES
              }`}
            />
            {fieldState?.error?.message && (
              <p className="mt-1 text-xs text-red-500">{fieldState.error.message}</p>
            )}
          </div>
        )}
      />
    </div>
  );
});

const PricingAndStockSection = memo(function PricingAndStockSection({ control }) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
      <ControlledInput
        control={control}
        name="price"
        type="number"
        label="قیمت اصلی (تومان)"
        placeholder="مثال: 45000000"
        className={BASE_INPUT_CLASSES}
        startContent={<FiDollarSign className="text-slate-400" />}
      />
      <ControlledInput
        control={control}
        name="salePrice"
        type="number"
        label="قیمت تخفیف‌خورده (اختیاری)"
        placeholder="باید کمتر از قیمت اصلی باشد"
        className={BASE_INPUT_CLASSES}
        startContent={<FiDollarSign className="text-green-500" />}
      />
      <ControlledInput
        control={control}
        name="stock"
        type="number"
        label="موجودی انبار"
        placeholder="مثال: 10"
        className={BASE_INPUT_CLASSES}
        startContent={<FiLayers className="text-slate-400" />}
      />
    </div>
  );
});

const CategorySection = memo(function CategorySection({ control, categories = [] }) {
  const selectId = useId();

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      <div className="md:col-span-1">
        <Controller
          name="category"
          control={control}
          defaultValue=""
          render={({ field, fieldState }) => (
            <div className="w-full">
              <label htmlFor={selectId} className="mb-1 block text-sm font-semibold text-slate-700">
                دسته‌بندی محصول <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <FiLayers className="pointer-events-none absolute right-3.5 top-1/2 z-10 -translate-y-1/2 text-slate-400" />
                <select
                  id={selectId}
                  {...field}
                  value={field.value ?? ''}
                  className={`w-full appearance-none rounded-2xl border bg-white py-3 pl-10 pr-10 text-sm outline-none transition ${
                    fieldState?.error ? ERROR_INPUT_CLASSES : NORMAL_INPUT_CLASSES
                  }`}
                >
                  <option value="">انتخاب دسته‌بندی</option>
                  {Array.isArray(categories) &&
                    categories.map((cat) => {
                      const id = String(cat?._id || cat?.id || '');
                      const label = cat?.name || cat?.title || 'Unknown';
                      return (
                        <option key={id} value={id}>
                          {label}
                        </option>
                      );
                    })}
                </select>
                <FiChevronDown className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              </div>
              {fieldState?.error?.message && (
                <p className="mt-1 text-xs text-red-500">{fieldState.error.message}</p>
              )}
            </div>
          )}
        />
      </div>

      <div className="md:col-span-1">
        <ControlledInput
          control={control}
          name="brand"
          label="برند"
          placeholder="مثال: ASUS"
          className={BASE_INPUT_CLASSES}
          startContent={<FiTag className="text-slate-400" />}
        />
      </div>

      <div className="md:col-span-1">
        <ControlledInput
          control={control}
          name="sku"
          label="کد محصول (SKU)"
          placeholder="مثال: ASUS-FA506"
          className={BASE_INPUT_CLASSES}
          startContent={<FiBox className="text-slate-400" />}
        />
      </div>
    </div>
  );
});

const SeoSection = memo(function SeoSection({ control }) {
  return (
    <div className="space-y-4 rounded-2xl border border-purple-100 bg-purple-50/30 p-4">
      <div className="flex items-center gap-2 text-purple-800">
        <FiStar className="text-lg" />
        <h3 className="text-sm font-bold">تنظیمات سئو (SEO)</h3>
      </div>

      <Controller
        name="seo.title"
        control={control}
        defaultValue=""
        render={({ field, fieldState }) => (
          <div>
            <label className="mb-1 block text-sm font-semibold text-slate-700">عنوان سئو</label>
            <input
              type="text"
              {...field}
              value={field.value ?? ''}
              placeholder="حداکثر ۷۰ کاراکتر برای نتایج جستجو"
              className={`w-full rounded-2xl border bg-white px-3 py-2.5 text-sm outline-none transition ${
                fieldState?.error ? ERROR_INPUT_CLASSES : NORMAL_INPUT_CLASSES
              }`}
            />
            {fieldState?.error?.message && (
              <p className="mt-1 text-xs text-red-500">{fieldState.error.message}</p>
            )}
          </div>
        )}
      />

      <Controller
        name="seo.description"
        control={control}
        defaultValue=""
        render={({ field, fieldState }) => (
          <div>
            <label className="mb-1 block text-sm font-semibold text-slate-700">توضیحات سئو</label>
            <textarea
              {...field}
              value={field.value ?? ''}
              rows={3}
              placeholder="حداکثر ۱۷۰ کاراکتر"
              className={`${BASE_TEXTAREA_CLASSES} ${
                fieldState?.error ? ERROR_INPUT_CLASSES : NORMAL_INPUT_CLASSES
              }`}
            />
            {fieldState?.error?.message && (
              <p className="mt-1 text-xs text-red-500">{fieldState.error.message}</p>
            )}
          </div>
        )}
      />
    </div>
  );
});

const FeaturesSection = memo(function FeaturesSection({ control, register }) {
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'features',
  });

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 pb-3">
        <div className="flex items-center gap-2 text-slate-800">
          <FiList className="text-lg text-blue-600" />
          <h3 className="text-sm font-bold">مشخصات فنی و ویژگی‌ها</h3>
        </div>
        <button
          type="button"
          onClick={() => append({ title: '', value: '' })}
          className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700 active:scale-95"
        >
          <FiPlus /> افزودن ویژگی
        </button>
      </div>

      {fields.length === 0 ? (
        <p className="py-2 text-center text-xs text-slate-500">
          هیچ ویژگی‌ای ثبت نشده است. از دکمه بالا برای اضافه کردن مشخصات استفاده کنید.
        </p>
      ) : (
        <div className="space-y-3">
          {fields.map((fieldItem, index) => (
            <div key={fieldItem.id} className="flex flex-col items-center gap-2 sm:flex-row">
              <input
                type="text"
                placeholder="عنوان ویژگی (مثال: پردازنده)"
                {...(register ? register(`features.${index}.title`) : {})}
                className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-800 outline-none transition placeholder:text-slate-400 hover:border-blue-400 focus:border-blue-500 sm:w-1/3"
              />
              <input
                type="text"
                placeholder="مقدار ویژگی (مثال: Intel Core i7 13620H)"
                {...(register ? register(`features.${index}.value`) : {})}
                className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-800 outline-none transition placeholder:text-slate-400 hover:border-blue-400 focus:border-blue-500 sm:w-2/3"
              />
              <button
                type="button"
                onClick={() => remove(index)}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-red-200 bg-red-50 text-red-600 transition hover:bg-red-100 active:scale-95"
                title="حذف ویژگی"
              >
                <FiTrash2 />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
});

const ImageManagerSection = memo(function ImageManagerSection({ imageManager }) {
  const [showLibrary, setShowLibrary] = useState(false);
  const fileInputId = useId();

  const existingItems = (imageManager?.existingImages || []).map((src, index) => ({
    src,
    type: 'existing',
    originalIndex: index,
  }));

  const newItems = (imageManager?.newImagePreviews || []).map((src, index) => ({
    src,
    type: 'new',
    originalIndex: index,
  }));

  const allImages = [...existingItems, ...newItems];

  return (
    <div className="space-y-3">
      <label className="block text-sm font-semibold text-slate-700">
        تصاویر محصول
        {allImages.length > 0 && (
          <span className="mr-2 text-xs font-normal text-slate-400">
            (تصویر اول به عنوان تصویر شاخص ذخیره می‌شود)
          </span>
        )}
      </label>

      {(imageManager?.duplicateWarnings || []).length > 0 && (
        <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3">
          <FiAlertTriangle className="mt-0.5 shrink-0 text-amber-500" />
          <div className="flex-1 text-xs text-amber-800">
            <p className="mb-1 font-semibold">این فایل‌ها قبلاً آپلود شده‌اند:</p>
            <ul className="list-disc space-y-0.5 pr-4">
              {imageManager.duplicateWarnings.map((name, i) => (
                <li key={i}>{name}</li>
              ))}
            </ul>
          </div>
          <button
            type="button"
            onClick={() => imageManager?.clearDuplicateWarnings?.()}
            className="shrink-0 text-amber-500 hover:text-amber-700"
          >
            <FiX />
          </button>
        </div>
      )}

      <div className="space-y-4 rounded-2xl border border-dashed border-blue-200 bg-blue-50/30 p-4">
        <label
          htmlFor={fileInputId}
          className="flex min-h-14 cursor-pointer items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition hover:border-blue-400 hover:text-blue-600"
        >
          <FiImage className="text-lg text-blue-600" />
          <span>انتخاب تصاویر از سیستم (یک یا چند تصویر)</span>
          <input
            id={fileInputId}
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => imageManager?.handleNewImageChange?.(e)}
            className="hidden"
          />
        </label>

        <button
          type="button"
          onClick={() => setShowLibrary((v) => !v)}
          className="flex w-full items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 transition hover:border-blue-400 hover:text-blue-600"
        >
          <div className="flex items-center gap-2">
            <FiDatabase className="text-blue-600" />
            <span>انتخاب از گالری سرور ({imageManager?.allLibraryImages?.length || 0})</span>
          </div>
          <FiChevronDown
            className={`transition-transform duration-200 ${showLibrary ? 'rotate-180' : ''}`}
          />
        </button>

        {showLibrary && (
          <div className="rounded-2xl border border-slate-200 bg-white p-3">
            {(imageManager?.allLibraryImages || []).length === 0 ? (
              <p className="py-4 text-center text-xs text-slate-500">تصویری روی سرور یافت نشد.</p>
            ) : (
              <div className="flex max-h-64 flex-wrap gap-2 overflow-y-auto p-1">
                {imageManager.allLibraryImages.map((imgPath, i) => {
                  const isSelected = imageManager?.isImageSelected?.(imgPath) ?? false;
                  return (
                    <button
                      key={i}
                      type="button"
                      onClick={() => !isSelected && imageManager?.addFromLibrary?.(imgPath)}
                      disabled={isSelected}
                      className={`relative h-20 w-20 overflow-hidden rounded-xl border-2 transition ${
                        isSelected
                          ? 'cursor-not-allowed border-blue-400 opacity-50'
                          : 'cursor-pointer border-slate-200 hover:border-blue-500'
                      }`}
                    >
                      <Image src={imgPath} alt="" fill sizes="80px" className="object-cover" />
                      {isSelected && (
                        <div className="absolute inset-0 flex items-center justify-center bg-blue-500/20">
                          <FiCheckCircle className="text-blue-600" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {allImages.length > 0 && (
          <div className="space-y-3 pt-2">
            <p className="text-xs font-bold text-slate-600">تصاویر انتخاب‌شده ({allImages.length})</p>
            <div className="flex flex-wrap gap-3">
              {allImages.map(({ src, type, originalIndex }, index) => (
                <div
                  key={`${type}-${originalIndex}`}
                  className={`group relative h-28 w-28 overflow-hidden rounded-2xl border-2 bg-white shadow-sm transition-all ${
                    index === 0
                      ? 'border-amber-400 ring-2 ring-amber-200'
                      : type === 'new'
                      ? 'border-blue-400'
                      : 'border-slate-200'
                  }`}
                >
                  <Image
                    src={src}
                    alt="تصویر محصول"
                    fill
                    sizes="112px"
                    className="object-cover"
                  />

                  {index === 0 && (
                    <div className="absolute bottom-0 left-0 right-0 z-10 flex items-center justify-center gap-1 bg-amber-400/95 py-0.5 text-[10px] font-bold text-white shadow-sm">
                      <FiStar className="text-[10px]" /> شاخص
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => imageManager?.removeImage?.(originalIndex, type)}
                    className="absolute right-1.5 top-1.5 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-red-500 text-white shadow transition hover:scale-110 active:scale-90"
                    title="حذف تصویر"
                  >
                    <FiX size={14} />
                  </button>

                  {index > 0 && type === 'existing' && (
                    <button
                      type="button"
                      onClick={() => imageManager?.reorderExisting?.(originalIndex, 0)}
                      className="absolute left-1.5 top-1.5 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-amber-400 text-white shadow transition hover:scale-110 active:scale-90"
                      title="انتخاب به عنوان تصویر شاخص"
                    >
                      <FiStar size={12} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
});

const StatusSection = memo(function StatusSection({ control }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
            <FiCheckCircle className="text-lg" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-800">وضعیت نمایش محصول</p>
            <p className="mt-1 text-xs text-slate-500">
              در صورت فعال بودن، محصول در فروشگاه نمایش داده خواهد شد.
            </p>
          </div>
        </div>
        <Controller
          name="isActive"
          control={control}
          defaultValue={true}
          render={({ field }) => (
            <Switch
              isSelected={Boolean(field.value)}
              onValueChange={field.onChange}
              color="primary"
              aria-label="وضعیت محصول"
            />
          )}
        />
      </div>
    </div>
  );
});

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export default function ProductForm({
  onSubmit,
  loading = false,
  categories = [],
  imageManager,
  serverError = '',
  isEdit = false,
  formMethods, // پشتیبانی اختیاری از ارسال مستقیم methods از والد
}) {
  const contextMethods = useFormContext();
  const methods = formMethods || contextMethods;

  // اگر هیچ فرم کنتکستی وجود نداشت هشدار بده تا دولوپر بلافاصله متوجه شود
  if (!methods) {
    console.error(
      "❌ خطا: ProductForm خارج از FormProvider رندر شده است! لطفاً کامپوننت را با <FormProvider {...methods}> احاطه کنید یا prop با نام formMethods را به آن پاس دهید."
    );
    return (
      <div className="rounded-2xl border border-red-300 bg-red-50 p-6 text-center text-sm font-semibold text-red-600">
        خطا در اتصال به React Hook Form: این کامپوننت باید درون FormProvider قرار گیرد.
      </div>
    );
  }

  const { handleSubmit, control, register } = methods;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="w-full space-y-6" dir="rtl">
      <FormErrorAlert message={serverError} />

      <div className="space-y-6 rounded-3xl border border-blue-100 bg-white p-4 shadow-sm sm:p-6">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
            <FiPackage className="text-xl" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-slate-800">
              {isEdit ? 'ویرایش اطلاعات محصول' : 'ایجاد محصول جدید'}
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              مشخصات، تصاویر و ویژگی‌های فنی محصول را تکمیل کنید.
            </p>
          </div>
        </div>

        <BasicInfoSection control={control} />
        <PricingAndStockSection control={control} />
        <CategorySection control={control} categories={categories} />
        <SeoSection control={control} />
        <FeaturesSection control={control} register={register} />
        <ImageManagerSection imageManager={imageManager} />
        <StatusSection control={control} />
      </div>

      <div className="flex justify-stretch sm:justify-end">
        <Button
          type="submit"
          color="primary"
          isLoading={loading}
          disabled={loading}
          className="h-12 w-full rounded-2xl bg-blue-600 px-10 font-bold text-white shadow-lg shadow-blue-100 transition-colors hover:bg-blue-700 sm:w-auto"
        >
          {isEdit ? 'ذخیره تغییرات' : 'ایجاد محصول'}
        </Button>
      </div>
    </form>
  );
}
