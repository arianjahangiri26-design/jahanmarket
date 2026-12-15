"use client";

import { useEffect } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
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
  createdBy: z.string().optional(),
});

/**
 * ✅ Logic ایجاد دسته‌بندی
 */
export default function CreateCategoryLogic() {
  const router = useRouter();
  
  // ✅ دریافت سشن کاربر جاری
  const { data: session } = useSession();
  const userId = session?.user?.id || session?.user?._id || "";
console.log(session);
console.log(data);
console.log("data");

  // ✅ CRUD Hook
  const categories = useCRUD("/api/admin/categories");

  // ✅ Image Manager Hook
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
      createdBy: userId,
    },
  });

  // اگر سشن کمی با تاخیر لود شد، مقدار createdBy را در فیلد فرم آپدیت می‌کنیم
  useEffect(() => {
    if (userId) {
      methods.setValue("createdBy", userId);
    }
  }, [userId, methods]);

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

      // ✅ شناسه سازنده (از فرم یا مستقیم از سشن)
      const creatorId = data.createdBy || userId;
      if (creatorId) {
        formData.append("createdBy", creatorId);
      }

      // ✅ تصاویر (از imageManager)
      if (imageManager?.preparePayload) {
        imageManager.preparePayload(formData);
      }

      // ✅ ارسال به API
      // نکته: هدر Content-Type برای FormData نباید دستی ست شود تا boundary به درستی تنظیم گردد
      const result = await categories.create(formData);

      if (result.success) {
        router.push("/admin/categories");
        router.refresh();
      }
    } catch (err) {
      console.error("خطای غیرمنتظره:", err);
    }
  };

  return (
    <FormProvider {...methods}>
      <CategoryForm
        onSubmit={onSubmit}
        loading={categories.loading}
        imageManager={imageManager}
        serverError={categories.error || ""}
        isEdit={false}
      />
    </FormProvider>
  );
}
