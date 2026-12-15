import connectToDatabase from "@/lib/database/db";
import users from "@/models/users";
import otp from "@/models/otp";
import { ZodError } from "zod";
import { verifyOtpSchema } from "@/lib/validators/auth/auth.schema";
import { errorResponse, successResponse } from "@/lib/utils/apiResponse";
import { hashOtpCode } from "@/lib/auth/otpHash";

const MAX_ATTEMPTS = 5;

export async function POST(req) {
  try {
    await connectToDatabase();

    const body = await req.json();
    const { challengeId, code } = verifyOtpSchema.parse(body);

    // Find OTP document by challengeId
    const otpDoc = await otp.findById(challengeId);

    if (!otpDoc) {
      console.log("❌ OTP document not found for challengeId:", challengeId);
      return errorResponse("درخواست OTP معتبر نیست", 400);
    }

    // Check expiration
    if (otpDoc.expireAt < new Date()) {
      console.log("❌ OTP expired for challengeId:", challengeId);
      await otp.deleteOne({ _id: otpDoc._id });
      return errorResponse("کد منقضی شده است. لطفاً کد جدید درخواست کنید", 400);
    }

    // Check max attempts
    if ((otpDoc.attempts || 0) >= MAX_ATTEMPTS) {
      await otp.deleteOne({ _id: otpDoc._id });
      return errorResponse(
        "تعداد تلاش‌های شما بیش از حد مجاز است. کد جدید درخواست کنید",
        429
      );
    }

    // Verify code
    const isCodeValid = otpDoc.code === hashOtpCode(code);

    if (!isCodeValid) {
      console.log("❌ Invalid OTP code. Attempts:", otpDoc.attempts || 0);
      await otp.updateOne({ _id: otpDoc._id }, { $inc: { attempts: 1 } });
      const remainingAttempts = MAX_ATTEMPTS - (otpDoc.attempts || 0) - 1;
      return errorResponse(
        `کد نامعتبر است. ${remainingAttempts} تلاش باقی مانده`,
        400
      );
    }

    // Handle based on OTP kind
    if (otpDoc.kind === 1) {
      // Registration
      const query = otpDoc.email
        ? { email: otpDoc.email }
        : { phoneNumber: otpDoc.phoneNumber };

      const existingUser = await users.findOne(query);

      if (existingUser) {
        await otp.deleteOne({ _id: otpDoc._id });
        return errorResponse("این حساب کاربری قبلاً ثبت شده است", 400);
      }

      // Create new user
      const user = await users.create({
        name: otpDoc.name || "کاربر جدید",
        phoneNumber: otpDoc.phoneNumber || null,
        email: otpDoc.email || null,
        AvatarImage: null,
        role: otpDoc.role || "user",
        IsActive: true,
        kind: 1,
      });

      await otp.deleteOne({ _id: otpDoc._id });

      const safeUser = {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        phoneNumber: user.phoneNumber,
        role: user.role,
      };

      return successResponse("ثبت‌نام با موفقیت انجام شد", 201, safeUser);
      
    } else if (otpDoc.kind === 2) {
      // Login
      const query = otpDoc.email
        ? { email: otpDoc.email }
        : { phoneNumber: otpDoc.phoneNumber };

      const user = await users.findOne(query);

      if (!user) {
        await otp.deleteOne({ _id: otpDoc._id });
        return errorResponse("کاربری یافت نشد", 404);
      }

      await otp.deleteOne({ _id: otpDoc._id });

      const safeUser = {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        phoneNumber: user.phoneNumber,
        role: user.role,
      };

      return successResponse("ورود با موفقیت انجام شد", 200, safeUser);
    } else {
      return errorResponse("نوع OTP نامعتبر است", 400);
    }
  } catch (error) {
    if (error instanceof ZodError) {
      return errorResponse(
        error.errors?.[0]?.message || "خطای اعتبارسنجی",
        400
      );
    }

    console.error("OTP Verify Error:", error);
    return errorResponse(error.message || "خطای سرور", 500);
  }
}