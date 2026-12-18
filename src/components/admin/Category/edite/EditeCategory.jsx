"use client";

import { useEffect, useState, useMemo } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { z } from "zod";

import useImageManager from "@/lib/upload-manager/client/useImageUploadManagerClient";
import CategoryForm from "../Form/FormCategory";
import { useFetch } from "@/hooks/crud/UseCrud";

// Validation schema
const categorySchema = z.object({
  name: z.string().min(1, "نام دسته‌بندی الزامی است"),
  slug: z.string().optional(),
  description: z.string().optional(),
  isActive: z.boolean().default(true),
});

export default function EditCategoryLogic({ categoryId }) {
  const router = useRouter();
  const [initialLoading, setInitialLoading] = useState(true);

  // Hook instances
  const fetchHook = useFetch();
  const updateHook = useFetch();

  const imageManager = useImageManager({
    uploadUrl: "/api/admin/uploads",
    checkDuplicates: true,
  });

  // Ensure image arrays exist to prevent UI crashes
  const safeImageManager = useMemo(
    () => ({
      ...imageManager,
      library: imageManager?.library || [],
      allImages: imageManager?.allImages || [],
      currentImages: imageManager?.currentImages || [],
      newPreviews: imageManager?.newPreviews || [],
      duplicateWarnings: imageManager?.duplicateWarnings || [],
    }),
    [imageManager]
  );

  // Unified runner helper for custom hook or native fetch
  const executeApi = async (url, options = {}) => {
    if (typeof fetchHook?.fetchData === "function") return await fetchHook.fetchData(url, options);
    if (typeof fetchHook?.execute === "function") return await fetchHook.execute(url, options);
    if (typeof fetchHook === "function") return await fetchHook(url, options);

    const res = await fetch(url, { ...options, cache: "no-store" });
    return await res.json();
  };

  // Form setup
  const methods = useForm({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: "",
      slug: "",
      description: "",
      isActive: true,
    },
  });

  // Fetch category data on mount
  useEffect(() => {
    let isMounted = true;

    async function loadCategory() {
      if (!categoryId) return;

      try {
        setInitialLoading(true);
        const res = await executeApi(`/api/admin/categories/${categoryId}`);
        console.log(res);
        
        // Extract category model from response structure (res.data.data or res.data)
        const category = res?.message?.data ;

        if (category && isMounted) {
          methods.reset({
            name: category.name || "",
            slug: category.slug || "",
            description: category.description || "",
            isActive: category.isActive ?? true,
          });

          // Populate existing images (handles single string or array)
          const rawImages = category.images || (category.image ? [category.image] : []);
          if (Array.isArray(rawImages) && rawImages.length > 0) {
            imageManager?.setImages?.(rawImages);
          }
        }
      } catch (err) {
        console.error("Failed to fetch category:", err);
      } finally {
        if (isMounted) setInitialLoading(false);
      }
    }

    loadCategory();
    return () => {
      isMounted = false;
    };
  }, [categoryId]);

  // Form submit handler
  const onSubmit = async (data) => {
    try {
      const formData = new FormData();
      formData.append("name", data.name.trim());
      if (data.slug?.trim()) formData.append("slug", data.slug.trim());
      if (data.description?.trim()) formData.append("description", data.description.trim());
      formData.append("isActive", String(data.isActive));

      // Append selected images to formData
      imageManager?.preparePayload?.(formData);

      const result = await executeApi(`/api/admin/categories/${categoryId}`, {
        method: "PUT",
        body: formData,
      });

      if (result) {
        router.push("/admin/categories");
        router.refresh();
      }
    } catch (err) {
      console.error("Update category failed:", err);
    }
  };

  if (initialLoading) {
    return (
      <div className="flex min-h-96 items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-blue-200 border-t-blue-600" />
          <p className="mt-4 text-sm text-slate-600">در حال بارگذاری...</p>
        </div>
      </div>
    );
  }

  return (
    <FormProvider {...methods}>
      <CategoryForm
        onSubmit={onSubmit}
        loading={Boolean(updateHook?.loading || updateHook?.isLoading)}
        imageManager={safeImageManager}
        serverError={updateHook?.error || ""}
        isEdit={true}
      />
    </FormProvider>
  );
}
