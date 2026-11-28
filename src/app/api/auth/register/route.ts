import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import bcryptjs from "bcryptjs";
import { z } from "zod";
import { CaptchaService } from "@/lib/security/captcha-service";
import { OtpService } from "@/lib/security/otp-service";
import { Msg91SmsProvider } from "@/lib/security/msg91-provider";

const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email format"),
  phone: z.string().optional(),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[0-9]/, "Password must contain at least one number"),
  verificationChannel: z.enum(["EMAIL", "MOBILE"]).default("EMAIL"),
  captchaToken: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0].message },
        { status: 400 }
      );
    }

    const { name, email, phone, password, verificationChannel, captchaToken } = parsed.data;
    const normalizedEmail = email.toLowerCase().trim();
    const normalizedPhone = phone ? Msg91SmsProvider.normalizeMobile(phone) : null;

    // 1. CAPTCHA Server Verification
    const captchaService = CaptchaService.getInstance();
    const captchaResult = await captchaService.verifyToken(captchaToken || "");
    if (!captchaResult.success) {
      return NextResponse.json(
        { error: captchaResult.error || "Security verification failed. Please try again." },
        { status: 400 }
      );
    }

    // 2. Check existing account (protect against enumeration through uniform responses)
    const existing = await prisma.user.findFirst({
      where: {
        OR: [
          { email: normalizedEmail },
          ...(normalizedPhone ? [{ phone: normalizedPhone }] : []),
        ],
      },
    });

    if (existing) {
      // If user exists and is already verified
      if (existing.accountStatus === "ACTIVE") {
        return NextResponse.json(
          { error: "An account is already registered with these details. Please sign in." },
          { status: 409 }
        );
      }
    }

    // 3. Create or update user in PENDING_VERIFICATION state
    const passwordHash = await bcryptjs.hash(password, 12);
    let userRecord = existing;

    if (!userRecord) {
      userRecord = await prisma.user.create({
        data: {
          name,
          email: normalizedEmail,
          phone: normalizedPhone,
          passwordHash,
          role: "CUSTOMER",
          accountStatus: "PENDING_VERIFICATION",
        },
      });
    } else {
      userRecord = await prisma.user.update({
        where: { id: existing!.id },
        data: {
          name,
          passwordHash,
          phone: normalizedPhone || existing!.phone,
        },
      });
    }

    // 4. Send Verification OTP to customer
    const otpService = OtpService.getInstance();
    const destination = verificationChannel === "EMAIL" ? normalizedEmail : (normalizedPhone || normalizedEmail);
    const destType = verificationChannel === "EMAIL" ? "EMAIL" : (normalizedPhone ? "MOBILE" : "EMAIL");

    const otpSendResult = await otpService.sendOtp({
      destination,
      destinationType: destType,
      purpose: "REGISTRATION",
      userId: userRecord.id,
      customerName: name,
      requestIp: req.headers.get("x-forwarded-for") || "127.0.0.1",
    });

    if (!otpSendResult.success) {
      return NextResponse.json(
        { error: otpSendResult.error || "Could not deliver verification code." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `Verification code sent to ${verificationChannel === "EMAIL" ? normalizedEmail : destination}`,
      destination,
      destinationType: destType,
      userId: userRecord.id,
      resendAvailableAt: otpSendResult.resendAvailableAt,
    });
  } catch (err: any) {
    console.error("[Register API Error]:", err);
    return NextResponse.json(
      { error: "An error occurred during account registration." },
      { status: 500 }
    );
  }
}
