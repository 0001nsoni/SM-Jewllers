import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { OtpService } from "@/lib/security/otp-service";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any)?.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const otpService = OtpService.getInstance();
    const settings = await otpService.getSettings();

    // Recent authentication logs
    const authLogs = await prisma.authenticationLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 20,
    });

    // Recent OTP delivery requests
    const otpLogs = await prisma.oTPRequestLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 20,
    });

    // Account counts
    const counts = {
      totalUsers: await prisma.user.count(),
      pendingVerification: await prisma.user.count({ where: { accountStatus: "PENDING_VERIFICATION" } }),
      activeUsers: await prisma.user.count({ where: { accountStatus: "ACTIVE" } }),
      suspendedUsers: await prisma.user.count({ where: { accountStatus: { in: ["SUSPENDED", "BLOCKED"] } } }),
    };

    return NextResponse.json({
      settings,
      authLogs,
      otpLogs,
      counts,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any)?.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const {
      emailVerificationEnabled,
      mobileVerificationEnabled,
      verificationPolicy,
      otpExpiryMinutes,
      otpResendCooldownSeconds,
      maxOtpAttempts,
      captchaEnabled,
      registrationEnabled,
      maxFailedLoginsBeforeLock,
      lockoutDurationMinutes,
    } = body;

    const existing = await prisma.authSecuritySettings.findFirst();

    const updated = await prisma.authSecuritySettings.upsert({
      where: { id: existing ? existing.id : "default" },
      update: {
        emailVerificationEnabled: emailVerificationEnabled !== undefined ? emailVerificationEnabled : true,
        mobileVerificationEnabled: mobileVerificationEnabled !== undefined ? mobileVerificationEnabled : true,
        verificationPolicy: verificationPolicy || "EITHER",
        otpExpiryMinutes: otpExpiryMinutes ? Number(otpExpiryMinutes) : 5,
        otpResendCooldownSeconds: otpResendCooldownSeconds ? Number(otpResendCooldownSeconds) : 60,
        maxOtpAttempts: maxOtpAttempts ? Number(maxOtpAttempts) : 5,
        captchaEnabled: captchaEnabled !== undefined ? captchaEnabled : true,
        registrationEnabled: registrationEnabled !== undefined ? registrationEnabled : true,
        maxFailedLoginsBeforeLock: maxFailedLoginsBeforeLock ? Number(maxFailedLoginsBeforeLock) : 5,
        lockoutDurationMinutes: lockoutDurationMinutes ? Number(lockoutDurationMinutes) : 15,
      },
      create: {
        id: "default",
        emailVerificationEnabled: emailVerificationEnabled !== undefined ? emailVerificationEnabled : true,
        mobileVerificationEnabled: mobileVerificationEnabled !== undefined ? mobileVerificationEnabled : true,
        verificationPolicy: verificationPolicy || "EITHER",
        otpExpiryMinutes: otpExpiryMinutes ? Number(otpExpiryMinutes) : 5,
        otpResendCooldownSeconds: otpResendCooldownSeconds ? Number(otpResendCooldownSeconds) : 60,
        maxOtpAttempts: maxOtpAttempts ? Number(maxOtpAttempts) : 5,
        captchaEnabled: captchaEnabled !== undefined ? captchaEnabled : true,
        registrationEnabled: registrationEnabled !== undefined ? registrationEnabled : true,
        maxFailedLoginsBeforeLock: maxFailedLoginsBeforeLock ? Number(maxFailedLoginsBeforeLock) : 5,
        lockoutDurationMinutes: lockoutDurationMinutes ? Number(lockoutDurationMinutes) : 15,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Authentication security policies updated successfully",
      settings: updated,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
