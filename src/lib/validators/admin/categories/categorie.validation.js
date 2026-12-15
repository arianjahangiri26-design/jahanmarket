import { z } from "zod";

// ============================================================================
// CONSTANTS - Centralized configuration for validation rules
// ============================================================================

// File validation limits
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

// Allowed image MIME types
const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/jpg",
];

// String length constraints
const STRING_CONSTRAINTS = {
  NAME_MIN: 2,
  NAME_MAX: 100,
  SLUG_MAX: 100,
  DESCRIPTION_MAX: 900,
  SEO_TITLE_MAX: 120,
  SEO_DESCRIPTION_MAX: 300,
};

// Regular expressions for format validation
// MongoDB ObjectId: exactly 24 hexadecimal characters
const MONGODB_OBJECT_ID_REGEX = /^[0-9a-fA-F]{24}$/;

// URL slug pattern: lowercase letters, numbers, hyphens only
// Valid: electronics, mobile-phones
// Invalid: Electronics (uppercase), mobile--phones (double hyphen), -mobile (leading hyphen)
const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

// ============================================================================
// HELPER FUNCTIONS - Preprocessing utilities
// ============================================================================

/**
 * Convert empty strings to undefined for optional fields
 * This allows Zod to properly validate optional fields by treating empty input as "not provided"
 * Usage: z.preprocess(emptyStringToUndefined, z.string().optional())
 *
 * شما باید:
 * 1. چک کنید value یک string است
 * 2. اگر string خالی یا فقط whitespace است، undefined برگردانید
 * 3. در غیر این صورت، value را همان‌طور برگردانید
 */
const emptyStringToUndefined = (value) => {
  // Check if value is a string type
  if (typeof value === "string") {
    // If string is empty or contains only whitespace, return undefined
    if (value.trim() === "") {
      return undefined;
    }
  }
  // Return value as-is for non-strings or non-empty strings
  return value;
};

/**
 * Normalize string by trimming and lowercasing
 * Used for slug and other case-insensitive fields to ensure consistency
 * Usage: z.preprocess(normalizeString, z.string().regex(SLUG_REGEX))
 *
 * شما باید:
 * 1. اگر value یک string نیست، آن را برگردانید
 * 2. String را trim کنید (spaces از جلو و عقب حذف کنید)
 * 3. تمام کاراکترها را به lowercase تبدیل کنید
 */
const normalizeString = (value) => {
  // If value is not a string, return as-is
  if (typeof value !== "string") {
    return value;
  }
  // Trim whitespace and convert to lowercase
  return value.trim().toLowerCase();
};

// ============================================================================
// FILE VALIDATION SCHEMA - Handle File, FileList, and Array types
// ============================================================================

/**
 * Validate image file: check size and MIME type
 * Supports multiple input types:
 *   - File: single File object (from file input)
 *   - FileList: collection from input[type="file"] element
 *   - Array: file array from form libraries (react-hook-form, etc)
 *
 * شما باید:
 * 1. اگر files خالی است، اجازه دهید (optional است)
 * 2. اگر یک array یا FileList است، اولین فایل را بررسی کنید
 * 3. اگر یک File object است، آن را بررسی کنید
 * 4. بررسی کنید که حجم فایل <= 5MB است
 * 5. بررسی کنید که نوع MIME در لیست مجاز است
 */
const fileSchema = z
  .any() // ✓ Accept any type initially (File, FileList, undefined, etc)
  .optional() // ✓ Field is optional
  .refine(
    // SIZE VALIDATION - Check file doesn't exceed 5MB
    (files) => {
      // If no files provided, validation passes (optional field)
      if (!files) return true;

      // Handle FileList (from HTML input[type="file"])
      if (files instanceof FileList && files.length === 0) return true;
      if (files instanceof FileList) {
        return files[0]?.size <= MAX_FILE_SIZE;
      }

      // Handle single File object
      if (files instanceof File) {
        return files.size <= MAX_FILE_SIZE;
      }

      // Handle array (from some form libraries)
      if (Array.isArray(files) && files.length === 0) return true;
      if (Array.isArray(files)) {
        return files[0]?.size <= MAX_FILE_SIZE;
      }

      // If type is unrecognized, fail validation
      return false;
    },
    // Error message shown when size validation fails
    {
      message: "حجم فایل باید کمتر از ۵ مگابایت باشد",
    }
  )
  .refine(
    // MIME TYPE VALIDATION - Check file is an allowed image format
    (files) => {
      // If no files provided, validation passes (optional field)
      if (!files) return true;

      // Handle FileList (from HTML input[type="file"])
      if (files instanceof FileList && files.length === 0) return true;
      if (files instanceof FileList) {
        const fileType = files[0]?.type;
        return ALLOWED_IMAGE_TYPES.includes(fileType);
      }

      // Handle single File object
      if (files instanceof File) {
        return ALLOWED_IMAGE_TYPES.includes(files.type);
      }

      // Handle array (from some form libraries)
      if (Array.isArray(files) && files.length === 0) return true;
      if (Array.isArray(files)) {
        const fileType = files[0]?.type;
        return ALLOWED_IMAGE_TYPES.includes(fileType);
      }

      // If type is unrecognized, fail validation
      return false;
    },
    // Error message shown when MIME type validation fails
    {
      message: "فقط فرمت‌های JPEG، PNG و WebP مجاز هستند",
    }
  );

// ============================================================================
// SEO METADATA SCHEMA - Optional search engine optimization fields
// ============================================================================

/**
 * SEO metadata schema (optional)
 * Stores search engine optimization information for category page
 *
 * شما باید:
 * 1. یک object با دو فیلد text بسازید: title و description
 * 2. هر فیلد اختیاری است (optional)
 * 3. هر فیلد trimmed شود (spaces حذف شود)
 * 4. طول محدود شود (title ≤120، description ≤300)
 * 5. کل object نیز اختیاری است (optional)
 */
const seoSchema = z
  .object({
    // SEO page title (displayed in browser tabs and search results)
    title: z.preprocess(
      emptyStringToUndefined,
      z
        .string({
          invalid_type_error: "عنوان سئو باید متن باشد",
        })
        .trim() // ✓ Remove leading/trailing whitespace
        .max(
          STRING_CONSTRAINTS.SEO_TITLE_MAX,
          `عنوان سئو حداکثر ${STRING_CONSTRAINTS.SEO_TITLE_MAX} کاراکتر است`
        )
        .optional()
    ),

    // SEO page description (displayed below title in search results)
    description: z.preprocess(
      emptyStringToUndefined,
      z
        .string({
          invalid_type_error: "توضیحات سئو باید متن باشد",
        })
        .trim() // ✓ Remove leading/trailing whitespace
        .max(
          STRING_CONSTRAINTS.SEO_DESCRIPTION_MAX,
          `توضیحات سئو حداکثر ${STRING_CONSTRAINTS.SEO_DESCRIPTION_MAX} کاراکتر است`
        )
        .optional()
    ),
  })
  .optional(); // ✓ Entire SEO object is optional

// ============================================================================
// CREATE CATEGORY SCHEMA - Validation for creating a new category
// ============================================================================

/**
 * Schema for creating a new category
 * All required fields must be provided for creation
 * File and SEO fields are optional
 *
 * شما باید:
 * 1. name: نام دسته‌بندی الزامی، 2-100 کاراکتر
 * 2. slug: اختیاری، lowercase, alphanumeric + hyphens فقط
 * 3. description: اختیاری، حداکثر 900 کاراکتر
 * 4. parent: اختیاری، معتبر MongoDB ObjectId
 * 5. isActive: اختیاری، boolean، پیش‌فرض true
 * 6. image: اختیاری، File/FileList، تایید شده توسط fileSchema
 * 7. seo: اختیاری، object با title/description
 */
export const createCategorySchema = z.object({
  // REQUIRED: Category display name
  // - Min 2 chars (avoid single letter names)
  // - Max 100 chars (reasonable limit)
  // - Required error message if missing
  name: z
    .string({
      required_error: "نام دسته‌بندی الزامی است",
      invalid_type_error: "نام دسته‌بندی باید متن باشد",
    })
    .trim() // ✓ Remove leading/trailing whitespace
    .min(
      STRING_CONSTRAINTS.NAME_MIN,
      `نام دسته‌بندی باید حداقل ${STRING_CONSTRAINTS.NAME_MIN} کاراکتر باشد`
    )
    .max(
      STRING_CONSTRAINTS.NAME_MAX,
      `نام دسته‌بندی حداکثر ${STRING_CONSTRAINTS.NAME_MAX} کاراکتر است`
    ),

  // OPTIONAL: URL-friendly slug for the category
  // - Used in URLs: /categories/electronics
  // - Must be lowercase, alphanumeric, hyphens only
  // - Preprocessed to convert empty string to undefined
  slug: z.preprocess(
    emptyStringToUndefined,
    z
      .string({
        invalid_type_error: "اسلاگ باید متن باشد",
      })
      .trim()
      .toLowerCase() // ✓ Ensure lowercase
      .regex(
        SLUG_REGEX,
        "اسلاگ فقط می‌تواند شامل حروف انگلیسی کوچک، اعداد و خط تیره باشد"
      )
      .max(
        STRING_CONSTRAINTS.SLUG_MAX,
        `اسلاگ حداکثر ${STRING_CONSTRAINTS.SLUG_MAX} کاراکتر است`
      )
      .optional()
  ),

  // OPTIONAL: Longer description of category
  // - Helps with SEO and admin understanding
  // - Max 900 characters
  description: z.preprocess(
    emptyStringToUndefined,
    z
      .string({
        invalid_type_error: "توضیحات باید متن باشد",
      })
      .trim()
      .max(
        STRING_CONSTRAINTS.DESCRIPTION_MAX,
        `توضیحات حداکثر ${STRING_CONSTRAINTS.DESCRIPTION_MAX} کاراکتر است`
      )
      .optional()
  ),

  // OPTIONAL: Parent category ID for nested categories
  // - Must be valid MongoDB ObjectId format
  // - Allows hierarchical category structure
  // - Preprocessed to convert empty string to undefined
  parent: z.preprocess(
    emptyStringToUndefined,
    z
      .string({
        invalid_type_error: "شناسه والد باید متن باشد",
      })
      .trim()
      .regex(
        MONGODB_OBJECT_ID_REGEX,
        "شناسه والد معتبر نیست (باید ObjectId معتبر باشد)"
      )
      .optional()
  ),

  // OPTIONAL: Active status flag
  // - true = category is visible in UI
  // - false = category is hidden
  // - Default: true (active by default)
  isActive: z
    .boolean({
      invalid_type_error: "وضعیت فعال‌بودن باید بولی باشد",
    })
    .optional()
    .default(true), // ✓ If not provided, default to active

  // OPTIONAL: Category image file
  // - Validated by fileSchema (size + MIME type)
  // - Supports File, FileList, or Array[File]
  image: fileSchema,

  // OPTIONAL: SEO metadata
  // - Contains title and description for search engines
  // - See seoSchema definition above
  seo: seoSchema,
});

// ============================================================================
// UPDATE CATEGORY SCHEMA - Validation for updating an existing category
// ============================================================================

/**
 * Schema for updating a category
 * All fields are optional (partial update support)
 * Same validation rules as create, but nothing is required
 *
 * شما باید:
 * 1. تمام فیلدها اختیاری باشند
 * 2. اگر یک فیلد ارسال شد، باید معتبر باشد
 * 3. اگر فیلد ارسال نشد، نادیده گرفته شود
 * 4. min/max constraints برای optional fields نیز اعمال شوند
 */
export const updateCategorySchema = z.object({
  // OPTIONAL: Update category name
  // - Same validation as create (2-100 chars)
  // - But field itself is optional
  // - Preprocessed to convert empty string to undefined
  name: z.preprocess(
    emptyStringToUndefined,
    z
      .string({
        invalid_type_error: "نام دسته‌بندی باید متن باشد",
      })
      .trim()
      .min(
        STRING_CONSTRAINTS.NAME_MIN,
        `نام دسته‌بندی باید حداقل ${STRING_CONSTRAINTS.NAME_MIN} کاراکتر باشد`
      )
      .max(
        STRING_CONSTRAINTS.NAME_MAX,
        `نام دسته‌بندی حداکثر ${STRING_CONSTRAINTS.NAME_MAX} کاراکتر است`
      )
      .optional()
  ),

  // OPTIONAL: Update URL slug
  // - Same validation as create (lowercase, alphanumeric, hyphens)
  // - But field itself is optional
  slug: z.preprocess(
    emptyStringToUndefined,
    z
      .string({
        invalid_type_error: "اسلاگ باید متن باشد",
      })
      .trim()
      .toLowerCase()
      .regex(
        SLUG_REGEX,
        "اسلاگ فقط می‌تواند شامل حروف انگلیسی کوچک، اعداد و خط تیره باشد"
      )
      .max(
        STRING_CONSTRAINTS.SLUG_MAX,
        `اسلاگ حداکثر ${STRING_CONSTRAINTS.SLUG_MAX} کاراکتر است`
      )
      .optional()
  ),

  // OPTIONAL: Update description
  // - Same validation as create (max 900 chars)
  // - But field itself is optional
  description: z.preprocess(
    emptyStringToUndefined,
    z
      .string({
        invalid_type_error: "توضیحات باید متن باشد",
      })
      .trim()
      .max(
        STRING_CONSTRAINTS.DESCRIPTION_MAX,
        `توضیحات حداکثر ${STRING_CONSTRAINTS.DESCRIPTION_MAX} کاراکتر است`
      )
      .optional()
  ),

  // OPTIONAL: Update parent category
  // - Same validation as create (valid MongoDB ObjectId)
  // - But field itself is optional
  parent: z.preprocess(
    emptyStringToUndefined,
    z
      .string({
        invalid_type_error: "شناسه والد باید متن باشد",
      })
      .trim()
      .regex(
        MONGODB_OBJECT_ID_REGEX,
        "شناسه والد معتبر نیست (باید ObjectId معتبر باشد)"
      )
      .optional()
  ),

  // OPTIONAL: Update active status
  // - true = visible, false = hidden
  // - No default for updates (preserve existing value if not provided)
  isActive: z
    .boolean({
      invalid_type_error: "وضعیت فعال‌بودن باید بولی باشد",
    })
    .optional(),

  // OPTIONAL: Update category image
  // - Validated by fileSchema (size + MIME type)
  // - Only replaced if new file is provided
  image: fileSchema,

  // OPTIONAL: Update SEO metadata
  // - Partial updates allowed (can update title without description, etc)
  seo: seoSchema,
});