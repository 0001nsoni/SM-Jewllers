import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { OtpService } from "@/lib/security/otp-service";
import { CaptchaService } from "@/lib/security/captcha-service";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { destination, enteredOtp, purpose = "REGISTRATION" } = body;

    if (!destination || !enteredOtp) {
      return NextResponse.json(
        { error: "Missing required verification details" },
        { status: 400 }
      );
    }

    const otpService = OtpService.getInstance();
    const verification = await otpService.verifyOtp({
      destination: destination.trim(),
      purpose,
      enteredOtp: enteredOtp.trim(),
      requestIp: req.headers.get("x-forwarded-for") || "127.0.0.1",
    });

    if (!verification.success) {
      return NextResponse.json(
        { error: verification.error || "Invalid verification code" },
        { status: 400 }
      );
    }

    // Determine destination type (email or phone)
    const isEmail = destination.includes("@");

    // Update user verification status and activate account
    const user = await prisma.user.findFirst({
      where: isEmail
        ? { email: destination.toLowerCase().trim() }
        : { phone: destination.trim() },
    });

    if (user) {
      const settings = await otpService.getSettings();
      const now = new Date();

      const updatedEmailVerified = isEmail ? now : user.emailVerified;
      const updatedMobileVerified = !isEmail ? now : user.mobileVerified;

      // Evaluate verification policy (EITHER, BOTH, EMAIL_ONLY, MOBILE_ONLY)
      let shouldActivate = false;
      if (settings.verificationPolicy === "EITHER") {
        shouldActivate = !!(updatedEmailVerified || updatedMobileVerified);
      } else if (settings.verificationPolicy === "BOTH") {
        shouldActivate = !!(updatedEmailVerified && updatedMobileVerified);
      } else if (settings.verificationPolicy === "EMAIL_ONLY") {
        shouldActivate = !!updatedEmailVerified;
      } else if (settings.verificationPolicy === "MOBILE_ONLY") {
        shouldActivate = !!updatedMobileVerified;
      }

      await prisma.user.update({
        where: { id: user.id },
        data: {
          emailVerified: updatedEmailVerified,
          mobileVerified: updatedMobileVerified,
          verificationMethod: isEmail ? "EMAIL" : "MOBILE",
          verifiedAt: now,
          accountStatus: shouldActivate ? "ACTIVE" : user.accountStatus,
        },
      });

      await prisma.authenticationLog.create({
        data: {
          userId: user.id,
          email: user.email,
          ipAddress: req.headers.get("x-forwarded-for") || "127.0.0.1",
          eventType: "VERIFY_OTP_SUCCESS",
          success: true,
          details: `Verified ${isEmail ? "email" : "mobile"} successfully. Account status: ${shouldActivate ? "ACTIVE" : "PENDING_VERIFICATION"}`,
        },
      });

      return NextResponse.json({
        success: true,
        message: "Account verified successfully. You may now log in.",
        accountStatus: shouldActivate ? "ACTIVE" : "PENDING_VERIFICATION",
      });
    }

    return NextResponse.json({
      success: true,
      message: "Code verified successfully.",
    });
  } catch (err: any) {
    console.error("[OTP Verify Error]:", err);
    return NextResponse.json({ error: "Failed to verify OTP code" }, { status: 500 });
  }
}
