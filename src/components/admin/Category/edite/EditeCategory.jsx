"use client";

import { useEffect, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { z } from "zod";
 
 import useImageManager from "@/lib/upload-manager/client/useImageUploadManagerClient";
import CategoryForm from "../Form/FormCategory";
import { useFetch } from "@/hooks/crud/UseCrud";

/**
 * Validation schema for category editing
 */
const categorySchema = z.object({
  name: z.string().min(1, "نام دسته‌بندی الزامی است"),
  slug: z.string().optional(),
  description: z.string().optional(),
  isActive: z.boolean().default(true),
});

/**
 * Component logic for updating an existing category using useFetch
 *
 * @param {Object} props
 * @param {string} props.categoryId - Target category ID
 */
export default function EditCategoryLogic({ categoryId }) {
  const router = useRouter();

  // State to track initial details fetching status
  const [initialLoading, setInitialLoading] = useState(true);

  // Hook instance for fetching existing category data
  const { execute: fetchCategory } = useFetch();

  // Hook instance for updating category data
  const { execute: updateCategory, loading: updating, error } = useFetch();

  // Image manager hook for handling category images
  const imageManager = useImageManager({
    uploadUrl: "/api/admin/uploads",
    checkDuplicates: true,
  });

  // React Hook Form instance with Zod schema resolution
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
   * Load existing category details on mount or ID change
   */
  useEffect(() => {
    async function loadCategory() {
      if (!categoryId) return;

      try {
        setInitialLoading(true);

        const response = await fetchCategory(`/api/admin/categories/${categoryId}`);
        // Support nested structure (e.g., response.data or response)
        const category = response?.data || response;

        if (category) {
          // Populate form fields
          methods.reset({
            name: category.name || "",
            slug: category.slug || "",
            description: category.description || "",
            isActive: category.isActive ?? true,
          });

          // Sync existing images with imageManager
          if (Array.isArray(category.images) && category.images.length > 0) {
            imageManager.currentImages.length = 0;
            imageManager.currentImages.push(...category.images);
          }
        }
      } catch (err) {
        console.error("Failed to load category details:", err);
      } finally {
        setInitialLoading(false);
      }
    }

    loadCategory();
  }, [categoryId]);

  /**
   * Handle form submission to update category
   *
   * @param {Object} data - Validated form values
   */
  const onSubmit = async (data) => {
    try {
      const formData = new FormData();

      // Append text fields
      formData.append("name", data.name.trim());

      if (data.slug?.trim()) {
        formData.append("slug", data.slug.trim());
      }

      if (data.description?.trim()) {
        formData.append("description", data.description.trim());
      }

      formData.append("isActive", String(data.isActive));

      // Append images managed by imageManager
      imageManager.preparePayload(formData);

      // Execute PUT/PATCH request to update category
      const result = await updateCategory(`/api/admin/categories/${categoryId}`, {
        method: "PUT",
        body: formData,
      });

      // Handle successful update
      if (result) {
        router.push("/admin/categories");
        router.refresh();
      }
    } catch (err) {
      console.error("Unexpected error during category update:", err);
    }
  };

  // Render loading spinner while fetching initial category details
  if (initialLoading) {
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
        loading={updating}
        imageManager={imageManager}
        serverError={error || ""}
        isEdit={true}
      />
    </FormProvider>
  );
}
