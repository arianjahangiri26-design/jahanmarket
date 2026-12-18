import { z } from "zod";

/**
 * Iranian Mobile Phone Regex: matches 11-digit numbers starting with 09 (e.g., 09123456789)
 */
const phoneRegex = /^09\d{9}$/;

/**
 * Standard Email Regex: validates standard RFC-compliant email formats
 */
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Generic security error message to mitigate User Enumeration and Information Disclosure attacks.
 * Never disclose whether the email, phone, or specific field caused the failure.
 */
const GENERIC_INVALID_CONTACT_ERROR = "اطلاعات وارد شده معتبر نمی‌باشد";
const GENERIC_INVALID_OTP_ERROR = "کد تایید معتبر نمی‌باشد";

/**
 * Utility preprocessor: Transforms empty or whitespace-only strings into undefined.
 * Ensures optional fields are not triggered by blank form submissions.
 */
const emptyStringToUndefined = (value) => {
  if (typeof value === "string" && value.trim() === "") {
    return undefined;
  }
  return value;
};

/**
 * Generic identifier schema (accepts either email or phone)
 */
const identifierSchema = z.preprocess(
  emptyStringToUndefined,
  z
    .string({
      required_error: GENERIC_INVALID_CONTACT_ERROR,
      invalid_type_error: GENERIC_INVALID_CONTACT_ERROR,
    })
    .trim()
    .optional()
);

/**
 * Phone number schema
 */
const phoneNumberSchema = z.preprocess(
  emptyStringToUndefined,
  z.string().trim().optional()
);

/**
 * Email schema
 */
const emailSchema = z.preprocess(
  emptyStringToUndefined,
  z.string().trim().optional()
);

/**
 * Shared contact fields across authentication requests
 */
const contactFields = {
  identifier: identifierSchema,
  phoneNumber: phoneNumberSchema,
  email: emailSchema,
  preferredOtpTarget: z.enum(["email", "phone"]).optional().default("email"),
};

/**
 * Security-hardened contact validation:
 * Validates presence of at least one valid identity point without leaking specific structural flaws.
 */
const validateContact = (data, ctx) => {
  const identifier = data.identifier?.trim() || "";
  const phoneNumber = data.phoneNumber?.trim() || "";
  const email = data.email?.trim() || "";

  const hasIdentifier = Boolean(identifier);
  const hasPhoneNumber = Boolean(phoneNumber);
  const hasEmail = Boolean(email);

  // Ensure at least one contact channel is supplied
  if (!hasIdentifier && !hasPhoneNumber && !hasEmail) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: GENERIC_INVALID_CONTACT_ERROR,
      path: ["identifier"],
    });
    return;
  }

  // Validate generic identifier field
  if (identifier) {
    const isEmail = emailRegex.test(identifier);
    const isPhoneNumber = phoneRegex.test(identifier);

    if (!isEmail && !isPhoneNumber) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: GENERIC_INVALID_CONTACT_ERROR,
        path: ["identifier"],
      });
      return;
    }
  }

  // Validate phone number if explicitly provided
  if (phoneNumber && !phoneRegex.test(phoneNumber)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: GENERIC_INVALID_CONTACT_ERROR,
      path: ["phoneNumber"],
    });
    return;
  }

  // Validate email address if explicitly provided
  if (email && !emailRegex.test(email)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: GENERIC_INVALID_CONTACT_ERROR,
      path: ["email"],
    });
    return;
  }
};

/**
 * OTP Code Schema:
 * Enforces strict 6-digit numeric verification code with opaque error responses.
 */
const otpCodeSchema = z
  .string({
    required_error: GENERIC_INVALID_OTP_ERROR,
    invalid_type_error: GENERIC_INVALID_OTP_ERROR,
  })
  .trim()
  .regex(/^\d{6}$/, GENERIC_INVALID_OTP_ERROR);

/**
 * Optional OTP schema for multi-step fallback forms
 */
const optionalOtpCodeSchema = z.preprocess(
  emptyStringToUndefined,
  otpCodeSchema.optional()
);

/**
 * Display name validation schema
 */
const nameSchema = z
  .string({
    required_error: "نام و نام خانوادگی الزامی است",
    invalid_type_error: "نام و نام خانوادگی نامعتبر است",
  })
  .trim()
  .min(3, "نام باید حداقل ۳ کاراکتر باشد")
  .max(64, "نام نمی‌تواند بیشتر از ۶۴ کاراکتر باشد");

/**
 * Helper for optional non-critical string properties
 */
const optionalStringSchema = z.preprocess(
  emptyStringToUndefined,
  z.string().optional()
);

/**
 * Schema for requesting OTP during login/registration
 */
export const sendOtpSchema = z
  .object({
    ...contactFields,
    name: nameSchema.optional(),
    role: optionalStringSchema,
    type: z.enum(["login", "register"], {
      required_error: GENERIC_INVALID_CONTACT_ERROR,
      invalid_type_error: GENERIC_INVALID_CONTACT_ERROR,
    }),
  })
  .superRefine(validateContact);

export const loginSendOtpSchema = sendOtpSchema;

/**
 * Schema for initial user registration draft
 */
export const registerSchema = z
  .object({
    ...contactFields,
    name: nameSchema,
    code: optionalOtpCodeSchema,
    role: optionalStringSchema,
    AvatarImage: optionalStringSchema,
  })
  .superRefine(validateContact);

export const registerSendOtpSchema = registerSchema;

/**
 * Schema for standalone OTP challenge verification
 */
export const verifyOtpSchema = z.object({
  challengeId: z
    .string({
      required_error: GENERIC_INVALID_OTP_ERROR,
      invalid_type_error: GENERIC_INVALID_OTP_ERROR,
    })
    .trim()
    .min(1, GENERIC_INVALID_OTP_ERROR),
  code: z
    .string({
      required_error: GENERIC_INVALID_OTP_ERROR,
      invalid_type_error: GENERIC_INVALID_OTP_ERROR,
    })
    .trim()
    .regex(/^\d{6}$/, GENERIC_INVALID_OTP_ERROR),
});

/**
 * Schema for finalizing registration with OTP code
 */
export const registerVerifyOtpSchema = z
  .object({
    ...contactFields,
    name: nameSchema,
    code: otpCodeSchema,
    role: optionalStringSchema,
    AvatarImage: optionalStringSchema,
  })
  .superRefine(validateContact);

/**
 * Schema for final login authentication via OTP
 */
export const loginSchema = z
  .object({
    ...contactFields,
    code: otpCodeSchema,
  })
  .superRefine(validateContact);

export const userAuth = registerSchema;
