"use client";

import { useEffect } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { z } from "zod";

import CategoryForm from "./CategoryForm";
import { useCRUD } from "@/hooks/useCRUD";
import { useImageManager } from "@/hooks/useImageManager";

/**
 * ✅ Schema اعتبارسنجی
 */
const categorySchema = z.object({
  name: z.string().min(1, "نام دسته‌بندی الزامی است"),
  slug: z.string().optional(),
  description: z.string().optional(),
  isActive: z.boolean().default(true),
});

/**
 * ✅ Logic ویرایش دسته‌بندی
 * 
 * @param {string} categoryId - شناسه دسته‌بندی
 */
export default function EditCategoryLogic({ categoryId }) {
  const router = useRouter();

  // ✅ CRUD Hook
  const categories = useCRUD("/api/admin/categories");

  // ✅ Image Manager Hook (تصاویر موجود بعداً set می‌شود)
  const imageManager = useImageManager({
    uploadUrl: "/api/admin/uploads",
    checkDuplicates: true,
  });

  // ✅ Form Hook
  const methods = useForm({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: "",
      slug: "",
      description: "",
      isActive: true,
    },
  });

  /**
   * ✅ بارگذاری اطلاعات دسته‌بندی
   */
  useEffect(() => {
    async function loadCategory() {
      if (!categoryId) return;

      const result = await categories.fetchOne(categoryId);

      if (result.success && result.data) {
        const category = result.data;

        // پر کردن فرم
        methods.reset({
          name: category.name || "",
          slug: category.slug || "",
          description: category.description || "",
          isActive: category.isActive ?? true,
        });

        // تنظیم تصاویر موجود
        if (Array.isArray(category.images) && category.images.length > 0) {
          // برای تنظیم تصاویر موجود باید مستقیماً state را تغییر دهیم
          // چون useImageManager در ابتدا با آرایه خالی initialize شده
          imageManager.currentImages.length = 0;
          imageManager.currentImages.push(...category.images);
        }
      }
    }

    loadCategory();
  }, [categoryId]);

  /**
   * ✅ ارسال فرم
   */
  const onSubmit = async (data) => {
    try {
      const formData = new FormData();

      // فیلدهای متنی
      formData.append("name", data.name.trim());
      
      if (data.slug?.trim()) {
        formData.append("slug", data.slug.trim());
      }
      
      if (data.description?.trim()) {
        formData.append("description", data.description.trim());
      }
      
      formData.append("isActive", String(data.isActive));

      // ✅ تصاویر
      imageManager.preparePayload(formData);

      // ✅ ارسال به API
      const result = await categories.update(categoryId, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (result.success) {
        router.push("/admin/categories");
        router.refresh();
      }
    } catch (err) {
      console.error("خطای غیرمنتظره:", err);
    }
  };

  // نمایش loading در حین بارگذاری
  if (categories.loading && !categories.currentItem) {
    return (
      <div className="flex min-h-96 items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-blue-200 border-t-blue-600"></div>
          <p className="mt-4 text-sm text-slate-600">در حال بارگذاری...</p>
        </div>
      </div>
    );
  }

  return (
    <FormProvider {...methods}>
      <CategoryForm
        onSubmit={onSubmit}
        loading={categories.loading}
        imageManager={imageManager}
        serverError={categories.error || ""}
        isEdit={true}
      />
    </FormProvider>
  );
}
