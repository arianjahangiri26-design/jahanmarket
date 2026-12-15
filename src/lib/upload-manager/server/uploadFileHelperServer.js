import { writeFile, unlink, mkdir } from "fs/promises";
import path from "path";
import crypto from "crypto";

// Configuration constants
const UPLOAD_ROOT = path.resolve(process.cwd(), "public", "uploads", "banners");
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB in bytes

// Map of allowed MIME types to file extensions
const MIME_EXTENSION_MAP = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

/**
 * Custom error class for upload-related errors
 */
class UploadError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
    this.name = "UploadError";
  }
}

/**
 * Detect actual file type from binary content (prevents fake extensions)
 * @param {Buffer} buffer - File content buffer
 * @returns {string|null} - Detected MIME type or null
 */
function detectMimeTypeFromBuffer(buffer) {
  // Check minimum buffer size
  if (!buffer || buffer.length < 12) return null;

  // Array of file signatures with their corresponding MIME types
  const signatures = [
    {
      // JPEG signature: FF D8 FF
      check: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
      mime: "image/jpeg",
    },
    {
      // PNG signature: 89 50 4E 47 0D 0A 1A 0A
      check: (b) =>
        b[0] === 0x89 &&
        b[1] === 0x50 &&
        b[2] === 0x4e &&
        b[3] === 0x47 &&
        b[4] === 0x0d &&
        b[5] === 0x0a &&
        b[6] === 0x1a &&
        b[7] === 0x0a,
      mime: "image/png",
    },
    {
      // GIF signature: 47 49 46 38 (37|39) 61
      check: (b) =>
        b[0] === 0x47 &&
        b[1] === 0x49 &&
        b[2] === 0x46 &&
        b[3] === 0x38 &&
        (b[4] === 0x37 || b[4] === 0x39) &&
        b[5] === 0x61,
      mime: "image/gif",
    },
    {
      // WebP signature: 52 49 46 46 ... 57 45 42 50
      check: (b) =>
        b[0] === 0x52 &&
        b[1] === 0x49 &&
        b[2] === 0x46 &&
        b[3] === 0x46 &&
        b[8] === 0x57 &&
        b[9] === 0x45 &&
        b[10] === 0x42 &&
        b[11] === 0x50,
      mime: "image/webp",
    },
  ];

  // Find the first matching signature
  const matched = signatures.find((sig) => sig.check(buffer));
  return matched ? matched.mime : null;
}

/**
 * Validate file object and size
 * @param {File} file - File to validate
 * @throws {UploadError} If validation fails
 */
function validateFile(file) {
  // Check if file exists and has required methods
  if (!file?.arrayBuffer || typeof file.arrayBuffer !== "function") {
    throw new UploadError("فایل معتبر نیست");
  }

  // Check for empty file
  if (file.size === 0) {
    throw new UploadError("فایل خالی است");
  }

  // Check maximum file size
  if (file.size > MAX_FILE_SIZE) {
    throw new UploadError("حجم تصویر نباید بیشتر از ۵ مگابایت باشد");
  }
}

/**
 * Validate MIME type consistency
 * @param {string} detectedMime - MIME type detected from file content
 * @param {string} claimedMime - MIME type claimed by file object
 * @throws {UploadError} If validation fails
 */
function validateMimeType(detectedMime, claimedMime) {
  // Check if detected MIME is valid and allowed
  if (!detectedMime || !MIME_EXTENSION_MAP[detectedMime]) {
    throw new UploadError(
      "فرمت تصویر نامعتبر است. فقط JPG, PNG, WEBP, GIF مجاز است"
    );
  }

  // Check if claimed MIME matches detected MIME
  // Exception: image/jpg and image/jpeg are considered the same
  const isJpegVariant =
    (claimedMime === "image/jpg" || claimedMime === "image/jpeg") &&
    detectedMime === "image/jpeg";

  if (claimedMime && claimedMime !== detectedMime && !isJpegVariant) {
    throw new UploadError("محتوای فایل با پسوند آن مطابقت ندارد");
  }
}

/**
 * Generate unique filename using timestamp, random string, and content hash
 * @param {Buffer} buffer - File content buffer
 * @param {string} extension - File extension
 * @returns {string} - Unique filename
 */
function generateUniqueFilename(buffer, extension) {
  const timestamp = Date.now();
  const hash = crypto
    .createHash("sha256")
    .update(buffer)
    .digest("hex")
    .slice(0, 16);
  const random = crypto.randomUUID().replace(/-/g, "").slice(0, 12);

  return `${timestamp}-${random}-${hash}${extension}`;
}

/**
 * Save banner image with full validation
 * @param {File} file - Uploaded file
 * @returns {Promise<string|null>} - Relative URL of saved file or null
 * @throws {UploadError} If upload fails
 */
export async function saveBannerImage(file) {
  // Return null if no file provided
  if (!file) return null;

  try {
    // Step 1: Initial file validation
    validateFile(file);

    // Step 2: Read file content
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Step 3: Detect and validate MIME type
    const detectedMime = detectMimeTypeFromBuffer(buffer);
    const claimedMime = file.type;
    validateMimeType(detectedMime, claimedMime);

    // Step 4: Generate unique filename
    const ext = MIME_EXTENSION_MAP[detectedMime];
    const filename = generateUniqueFilename(buffer, ext);

    // Step 5: Ensure upload directory exists
    await mkdir(UPLOAD_ROOT, { recursive: true });

    // Step 6: Write file to disk
    const targetPath = path.join(UPLOAD_ROOT, filename);
    await writeFile(targetPath, buffer);

    // Step 7: Return relative URL
    return `/uploads/banners/${filename}`;
  } catch (error) {
    // Re-throw UploadError as-is
    if (error instanceof UploadError) {
      throw error;
    }
    // Wrap other errors in UploadError
    throw new UploadError("خطا در آپلود تصویر", 500);
  }
}

/**
 * Remove uploaded file with path traversal protection
 * @param {string} relativeUrl - Relative URL of file to remove
 * @returns {Promise<boolean>} - True if file was removed, false otherwise
 */
export async function removeUploadFile(relativeUrl) {
  // Validate input
  if (!relativeUrl || typeof relativeUrl !== "string") {
    return false;
  }

  try {
    // Step 1: Normalize path and remove leading slashes
    const normalized = path.normalize(relativeUrl).replace(/^[/\\]+/, "");

    // Step 2: Convert to absolute path
    const absolutePath = path.resolve(process.cwd(), "public", normalized);

    // Step 3: Security check - prevent path traversal attacks
    // Ensure file is within UPLOAD_ROOT
    if (!absolutePath.startsWith(UPLOAD_ROOT)) {
      console.warn(`Attempted access outside allowed directory: ${absolutePath}`);
      return false;
    }

    // Step 4: Delete the file
    await unlink(absolutePath);
    return true;
  } catch (error) {
    // If file doesn't exist, return false without throwing
    if (error.code === "ENOENT") {
      return false;
    }
    // Log other errors but don't throw
    console.error("Error removing file:", error);
    return false;
  }
}
