"use client";

import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { z } from "zod";
 
  import useImageManager from "@/lib/upload-manager/client/useImageUploadManagerClient";
import CategoryForm from "../Form/FormCategory";
import { useFetch } from "@/hooks/crud/UseCrud";

/**
 * Validation schema for category creation
 */
const categorySchema = z.object({
  name: z.string().min(1, "نام دسته‌بندی الزامی است"),
  slug: z.string().optional(),
  description: z.string().optional(),
  isActive: z.boolean().default(true),
});

/**
 * Component logic for creating a new category using useFetch
 */
export default function CreateCategoryLogic() {
  const router = useRouter();

  // Custom fetch hook instance for submitting category data
  const { execute, loading, error } = useFetch();

  // Image manager hook for handling image uploads and previews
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
   * Handle form submission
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

      // Execute POST request to create category
      // Do not manually set 'Content-Type': browser handles boundary automatically
      const result = await execute("/api/admin/categories", {
        method: "POST",
        body: formData,
      });

      // Handle successful creation
      if (result) {
        router.push("/admin/categories");
        router.refresh();
      }
    } catch (err) {
      console.error("Unexpected error during category creation:", err);
    }
  };

  return (
    <FormProvider {...methods}>
      <CategoryForm
        onSubmit={onSubmit}
        loading={loading}
        imageManager={imageManager}
        serverError={error || ""}
        isEdit={false}
      />
    </FormProvider>
  );
}
