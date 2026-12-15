import { z } from "zod";

/**
 * Base product fields validation
 */
const baseProductSchema = z.object({
  name: z
    .string()
    .min(3, "نام محصول حداقل 3 کاراکتر باید باشد")
    .max(200, "نام محصول حداکثر 200 کاراکتر"),
  slug: z.string().optional().default(""),
  price: z.coerce
    .number({ invalid_type_error: "قیمت باید عدد باشد" })
    .positive("قیمت باید بیشتر از 0 باشد"),
  salePrice: z.coerce
    .number({ invalid_type_error: "قیمت تخفیف باید عدد باشد" })
    .positive("قیمت تخفیف باید بیشتر از 0 باشد")
    .optional()
    .nullable()
    .or(z.literal("")),
  stock: z.coerce
    .number({ invalid_type_error: "موجودی باید عدد باشد" })
    .nonnegative("موجودی نمی‌تواند منفی باشد"),
  category: z
    .string()
    .min(1, "انتخاب دسته‌بندی الزامی است"),
  description: z
    .string()
    .min(10, "توضیحات حداقل 10 کاراکتر باید باشد")
    .max(5000, "توضیحات حداکثر 5000 کاراکتر"),
  summary: z
    .string()
    .max(300, "خلاصه حداکثر 300 کاراکتر")
    .optional()
    .default(""),
  brand: z
    .string()
    .max(100, "برند حداکثر 100 کاراکتر")
    .optional()
    .default(""),
  sku: z
    .string()
    .max(50, "SKU حداکثر 50 کاراکتر")
    .optional()
    .default(""),
  isActive: z.boolean().default(true),
});

/**
 * SEO metadata schema
 */
const seoSchema = z.object({
  title: z
    .string()
    .max(70, "عنوان SEO حداکثر 70 کاراکتر")
    .optional()
    .default(""),
  description: z
    .string()
    .max(170, "توضیحات SEO حداکثر 170 کاراکتر")
    .optional()
    .default(""),
}).default({});

/**
 * Key-value specifications/features schema
 */
const featureSchema = z
  .array(
    z.object({
      title: z
        .string()
        .min(1, "عنوان ویژگی الزامی است")
        .max(100, "عنوان ویژگی حداکثر 100 کاراکتر"),
      value: z
        .string()
        .min(1, "مقدار ویژگی الزامی است")
        .max(500, "مقدار ویژگی حداکثر 500 کاراکتر"),
    })
  )
  .default([]);

/**
 * Complete Product Schema with conditional validation
 */
export const productSchema = baseProductSchema
  .extend({
    seo: seoSchema,
    features: featureSchema,
  })
  .refine(
    (data) => {
      // Validate that sale price is strictly lower than base price if provided
      if (data.salePrice && Number(data.salePrice) >= Number(data.price)) {
        return false;
      }
      return true;
    },
    {
      message: "قیمت تخفیف باید کمتر از قیمت اصلی باشد",
      path: ["salePrice"],
    }
  );

/**
 * Default initial values matching the schema specification
 */
export const productDefaultValues = {
  name: "",
  slug: "",
  price: "",
  salePrice: "",
  stock: "",
  category: "",
  description: "",
  summary: "",
  brand: "",
  sku: "",
  seo: {
    title: "",
    description: "",
  },
  features: [],
  isActive: true,
};
