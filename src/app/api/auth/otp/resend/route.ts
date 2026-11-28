import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { OtpService } from "@/lib/security/otp-service";
import { CaptchaService } from "@/lib/security/captcha-service";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { destination, destinationType, purpose = "REGISTRATION", captchaToken } = body;

    if (!destination || !destinationType) {
      return NextResponse.json({ error: "Destination required" }, { status: 400 });
    }

    // CAPTCHA check on resend to prevent abuse
    if (captchaToken) {
      const captchaService = CaptchaService.getInstance();
      const captchaCheck = await captchaService.verifyToken(captchaToken);
      if (!captchaCheck.success) {
        return NextResponse.json(
          { error: "Security check failed. Please refresh and retry." },
          { status: 400 }
        );
      }
    }

    const otpService = OtpService.getInstance();
    const result = await otpService.sendOtp({
      destination: destination.trim(),
      destinationType,
      purpose,
      requestIp: req.headers.get("x-forwarded-for") || "127.0.0.1",
    });

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 429 });
    }

    return NextResponse.json({
      success: true,
      message: `A fresh verification code was dispatched to ${destination}`,
      resendAvailableAt: result.resendAvailableAt,
    });
  } catch (err: any) {
    console.error("[OTP Resend Error]:", err);
    return NextResponse.json({ error: "Failed to resend code" }, { status: 500 });
  }
}
