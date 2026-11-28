import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import bcryptjs from "bcryptjs";
import { OtpService } from "@/lib/security/otp-service";
import { CaptchaService } from "@/lib/security/captcha-service";

/**
 * Forgot password OTP initiation & completion workflow
 */
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { action, identifier, enteredOtp, newPassword, captchaToken } = body;

    const otpService = OtpService.getInstance();
    const captchaService = CaptchaService.getInstance();

    // 1. INITIATE RECOVERY (Send OTP)
    if (action === "SEND_OTP") {
      if (!identifier) {
        return NextResponse.json({ error: "Please enter your email or registered phone number" }, { status: 400 });
      }

      // Verify CAPTCHA
      const captchaResult = await captchaService.verifyToken(captchaToken || "");
      if (!captchaResult.success) {
        return NextResponse.json(
          { error: captchaResult.error || "Security check failed" },
          { status: 400 }
        );
      }

      const cleanId = identifier.trim();
      const isEmail = cleanId.includes("@");

      // Lookup user without disclosing existence publicly
      const user = isEmail
        ? await prisma.user.findUnique({ where: { email: cleanId.toLowerCase() } })
        : await prisma.user.findFirst({ where: { phone: cleanId } });

      if (user) {
        await otpService.sendOtp({
          destination: cleanId,
          destinationType: isEmail ? "EMAIL" : "MOBILE",
          purpose: "FORGOT_PASSWORD",
          userId: user.id,
          customerName: user.name,
          requestIp: req.headers.get("x-forwarded-for") || "127.0.0.1",
        });
      }

      // Consistent response to protect against account enumeration
      return NextResponse.json({
        success: true,
        message: "If an account matches your details, a 6-digit recovery code has been dispatched.",
        destination: cleanId,
        destinationType: isEmail ? "EMAIL" : "MOBILE",
      });
    }

    // 2. RESET PASSWORD WITH VERIFIED OTP
    if (action === "RESET_PASSWORD") {
      if (!identifier || !enteredOtp || !newPassword) {
        return NextResponse.json({ error: "All reset fields are required" }, { status: 400 });
      }

      if (newPassword.length < 8) {
        return NextResponse.json(
          { error: "New password must be at least 8 characters long" },
          { status: 400 }
        );
      }

      // Verify OTP
      const verifyRes = await otpService.verifyOtp({
        destination: identifier.trim(),
        purpose: "FORGOT_PASSWORD",
        enteredOtp: enteredOtp.trim(),
      });

      if (!verifyRes.success) {
        return NextResponse.json({ error: verifyRes.error || "Invalid recovery code" }, { status: 400 });
      }

      const isEmail = identifier.includes("@");
      const user = isEmail
        ? await prisma.user.findUnique({ where: { email: identifier.toLowerCase().trim() } })
        : await prisma.user.findFirst({ where: { phone: identifier.trim() } });

      if (!user) {
        return NextResponse.json({ error: "Account could not be resolved" }, { status: 404 });
      }

      // Update password hash and clear any previous lockouts
      const newHash = await bcryptjs.hash(newPassword, 12);
      await prisma.user.update({
        where: { id: user.id },
        data: {
          passwordHash: newHash,
          failedLoginAttempts: 0,
          lockoutUntil: null,
        },
      });

      await prisma.authenticationLog.create({
        data: {
          userId: user.id,
          email: user.email,
          ipAddress: req.headers.get("x-forwarded-for") || "127.0.0.1",
          eventType: "PASSWORD_RESET",
          success: true,
          details: "Password reset completed via OTP verification",
        },
      });

      return NextResponse.json({
        success: true,
        message: "Your password has been reset successfully. Please sign in with your new password.",
      });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (err: any) {
    console.error("[Forgot Password Error]:", err);
    return NextResponse.json({ error: "Failed to process password recovery request" }, { status: 500 });
  }
}
