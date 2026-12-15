/**
 * @fileoverview SMS.ir Verification Pattern Service Client.
 * Handles high-priority transactional SMS delivery (OTP / verification codes).
 */

const SMS_IR_VERIFY_ENDPOINT = "https://api.sms.ir/v1/send/verify";
const REQUEST_TIMEOUT_MS = 8000; // 8-second network abort timeout

/**
 * Dispatches an OTP verification code using SMS.ir fast verification service (Pattern route).
 *
 * @param {string} mobile - Recipient mobile number (e.g. "09123456789")
 * @param {string|number} code - Security verification code to be replaced in template
 * @returns {Promise<{success: boolean, messageId?: number, cost?: number, error?: string}>}
 */
export async function sendOtpSms(mobile, code) {
  const apiKey = process.env.SMS_IR_API_KEY;
  const parsedTemplateId = Number(process.env.SMS_IR_TEMPLATE_ID);

  // Validate presence and integrity of environment configurations
  if (!apiKey || !Number.isInteger(parsedTemplateId) || parsedTemplateId <= 0) {
    console.error("[SMS Service] Missing or invalid SMS_IR_API_KEY / SMS_IR_TEMPLATE_ID in environment variables.");
    return {
      success: false,
      error: "پیکربندی سرویس پیامک ناقص است.",
    };
  }

  // Basic sanitization of recipient mobile number
  if (typeof mobile !== "string" || !mobile.trim()) {
    return {
      success: false,
      error: "شماره گیرنده نامعتبر است.",
    };
  }

  const cleanMobile = mobile.trim().replace(/^(\+98|0098)/, "0");

  const payload = {
    mobile: cleanMobile,
    templateId: parsedTemplateId,
    parameters: [
      {
        name: "Code", // Must strictly match the variable name registered on sms.ir panel without '#'
        value: String(code),
      },
    ],
  };

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(SMS_IR_VERIFY_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "text/plain",
        "x-api-key": apiKey
      },
      body: JSON.stringify(payload),
      cache: "no-store",
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    const result = await response.json().catch(() => null);

    // SMS.ir returns status: 1 upon successful message dispatch
    if (response.ok && result?.status === 1) {
      return {
        success: true,
        messageId: result.data?.messageId,
        cost: result.data?.cost,
      };
    }

    console.error("[SMS Service] Provider returned error response:", {
      status: response.status,
      providerStatus: result?.status,
      message: result?.message,
    });

    return {
      success: false,
      error: result?.message || "ارسال پیامک از سمت درگاه با خطا مواجه شد.",
    };
  } catch (error) {
    clearTimeout(timeoutId);

    if (error.name === "AbortError") {
      console.error("[SMS Service] Request timed out while connecting to sms.ir.");
      return {
        success: false,
        error: "زمان پاسخ‌دهی سرور پیامک به پایان رسید.",
      };
    }

    console.error("[SMS Service] Unexpected network failure:", error.message || error);
    return {
      success: false,
      error: "خطای شبکه هنگام ارتباط با سرور پیامک.",
    };
  }
}
