import crypto from "crypto";
import prisma from "../prisma";
import { BrevoEmailProvider } from "./brevo-provider";
import { Msg91SmsProvider } from "./msg91-provider";
import { IEmailProvider } from "./email-interface";
import { ISmsProvider } from "./sms-interface";

export type OtpDestinationType = "EMAIL" | "MOBILE";
export type OtpPurpose = "REGISTRATION" | "LOGIN" | "FORGOT_PASSWORD" | "SENSITIVE_ACTION";

export class OtpService {
  private static instance: OtpService;
  private emailProvider: IEmailProvider;
  private smsProvider: ISmsProvider;

  private constructor() {
    this.emailProvider = new BrevoEmailProvider();
    this.smsProvider = new Msg91SmsProvider();
  }

  public static getInstance(): OtpService {
    if (!OtpService.instance) {
      OtpService.instance = new OtpService();
    }
    return OtpService.instance;
  }

  public setEmailProvider(provider: IEmailProvider) {
    this.emailProvider = provider;
  }

  public setSmsProvider(provider: ISmsProvider) {
    this.smsProvider = provider;
  }

  /**
   * Generate cryptographically secure 6-digit numeric OTP
   */
  public generateSecureOtp(): string {
    const buffer = crypto.randomBytes(4);
    const num = buffer.readUInt32BE(0) % 1000000;
    return num.toString().padStart(6, "0");
  }

  /**
   * Secure SHA-256 hash of OTP for storage (never store plaintext)
   */
  public hashOtp(otp: string): string {
    const salt = process.env.NEXTAUTH_SECRET || "sm_jewellers_secure_salt_key";
    return crypto.createHmac("sha256", salt).update(otp).digest("hex");
  }

  /**
   * Anonymized hash of destination (email/mobile) for privacy-preserving rate limit tracking
   */
  public hashDestination(destination: string): string {
    return crypto.createHash("sha256").update(destination.toLowerCase().trim()).digest("hex");
  }

  /**
   * Retrieve Auth Security Settings
   */
  public async getSettings() {
    let settings = await prisma.authSecuritySettings.findFirst();
    if (!settings) {
      settings = await prisma.authSecuritySettings.create({
        data: {
          id: "default",
          emailVerificationEnabled: true,
          mobileVerificationEnabled: true,
          verificationPolicy: "EITHER", // EITHER, BOTH, EMAIL_ONLY, MOBILE_ONLY
          otpExpiryMinutes: 5,
          otpResendCooldownSeconds: 60,
          maxOtpAttempts: 5,
          captchaEnabled: true,
          captchaProvider: "CLOUDFLARE_TURNSTILE",
          emailProvider: "BREVO",
          smsProvider: "MSG91",
          googleAuthEnabled: true,
          registrationEnabled: true,
          maxFailedLoginsBeforeLock: 5,
          lockoutDurationMinutes: 15,
        },
      });
    }
    return settings;
  }

  /**
   * Send OTP to Email or Mobile destination with rate-limiting, single-use invalidation & cooldown
   */
  public async sendOtp(input: {
    destination: string;
    destinationType: OtpDestinationType;
    purpose: OtpPurpose;
    userId?: string;
    customerName?: string;
    requestIp: string;
  }): Promise<{ success: boolean; error?: string; resendAvailableAt?: Date }> {
    const settings = await this.getSettings();
    const dest = input.destination.trim();
    const destHash = this.hashDestination(dest);
    const now = new Date();

    // 1. IP and Destination Rate Limiting (Prevent SMS/Email Bombing)
    // Check maximum requests sent to this destination in the last 15 minutes (Max 5)
    const fifteenMinsAgo = new Date(now.getTime() - 15 * 60 * 1000);
    const recentDestCount = await prisma.oTPRequestLog.count({
      where: {
        destinationHash: destHash,
        createdAt: { gte: fifteenMinsAgo },
      },
    });

    if (recentDestCount >= 5) {
      return {
        success: false,
        error: "Too many OTP requests for this contact method. Please try again after 15 minutes.",
      };
    }

    // Check IP rate limit (Max 15 requests per IP per 15 minutes)
    const recentIpCount = await prisma.oTPRequestLog.count({
      where: {
        requestIp: input.requestIp,
        createdAt: { gte: fifteenMinsAgo },
      },
    });

    if (recentIpCount >= 15) {
      return {
        success: false,
        error: "Rate limit exceeded from this network. Please wait a few minutes before requesting another code.",
      };
    }

    // 2. Check Resend Cooldown against existing active OTP
    const existingActiveOtp = await prisma.oTPVerification.findFirst({
      where: {
        destination: dest,
        purpose: input.purpose,
        consumedAt: null,
        expiresAt: { gt: now },
      },
      orderBy: { createdAt: "desc" },
    });

    if (existingActiveOtp && existingActiveOtp.resendAvailableAt > now) {
      const waitSeconds = Math.ceil(
        (existingActiveOtp.resendAvailableAt.getTime() - now.getTime()) / 1000
      );
      return {
        success: false,
        error: `Please wait ${waitSeconds} seconds before requesting a new OTP.`,
        resendAvailableAt: existingActiveOtp.resendAvailableAt,
      };
    }

    // 3. Invalidate previous pending OTPs for this destination and purpose (Single-use requirement)
    await prisma.oTPVerification.updateMany({
      where: {
        destination: dest,
        purpose: input.purpose,
        consumedAt: null,
      },
      data: {
        consumedAt: now, // mark invalidated
      },
    });

    // 4. Generate new 6-digit OTP and secure hash
    const rawOtp = this.generateSecureOtp();
    const otpHash = this.hashOtp(rawOtp);
    const expiresAt = new Date(now.getTime() + settings.otpExpiryMinutes * 60 * 1000);
    const resendAvailableAt = new Date(now.getTime() + settings.otpResendCooldownSeconds * 1000);

    // Save record to DB
    await prisma.oTPVerification.create({
      data: {
        userId: input.userId,
        destination: dest,
        destinationType: input.destinationType,
        purpose: input.purpose,
        otpHash,
        expiresAt,
        resendAvailableAt,
        maxAttempts: settings.maxOtpAttempts,
        ipAddress: input.requestIp,
      },
    });

    // 5. Transmit OTP through corresponding provider
    let providerResult: { success: boolean; error?: string } = { success: false };

    if (input.destinationType === "EMAIL") {
      const emailHtml = this.getPremiumEmailHtml(rawOtp, input.customerName);
      providerResult = await this.emailProvider.sendEmail({
        toEmail: dest,
        toName: input.customerName || "Valued Patron",
        subject: "Your SM Jewellers Verification Code",
        htmlContent: emailHtml,
        textContent: `Welcome to SM Jewellers. Your verification code is: ${rawOtp}. This code expires in 5 minutes.`,
      });
    } else {
      providerResult = await this.smsProvider.sendOtp({
        mobileNumber: dest,
        otp: rawOtp,
      });
    }

    // 6. Log attempt in OTPRequestLog (without storing raw OTP)
    await prisma.oTPRequestLog.create({
      data: {
        destinationHash: destHash,
        requestIp: input.requestIp,
        requestType: input.destinationType,
        purpose: input.purpose,
        provider: input.destinationType === "EMAIL" ? this.emailProvider.name : this.smsProvider.name,
        status: providerResult.success ? "SENT" : "FAILED",
        errorMessage: providerResult.error,
      },
    });

    if (!providerResult.success) {
      return {
        success: false,
        error: providerResult.error || "Failed to deliver verification code",
      };
    }

    return {
      success: true,
      resendAvailableAt,
    };
  }

  /**
   * Verify entered OTP with max attempt enforcement & single-use consumption
   */
  public async verifyOtp(input: {
    destination: string;
    purpose: OtpPurpose;
    enteredOtp: string;
    requestIp?: string;
  }): Promise<{ success: boolean; error?: string; userId?: string }> {
    const dest = input.destination.trim();
    const entered = input.enteredOtp.trim();
    const now = new Date();

    if (!entered || entered.length !== 6) {
      return { success: false, error: "Please enter the complete 6-digit code." };
    }

    const record = await prisma.oTPVerification.findFirst({
      where: {
        destination: dest,
        purpose: input.purpose,
        consumedAt: null,
      },
      orderBy: { createdAt: "desc" },
    });

    if (!record) {
      return { success: false, error: "No active verification code found. Please request a new one." };
    }

    // Check expiry
    if (record.expiresAt < now) {
      return { success: false, error: "This verification code has expired. Please request a new one." };
    }

    // Check maximum attempts
    if (record.attempts >= record.maxAttempts) {
      return {
        success: false,
        error: "Maximum verification attempts exceeded. Please request a fresh code.",
      };
    }

    // Compare hash
    const expectedHash = this.hashOtp(entered);
    const isMatch = crypto.timingSafeEqual(
      Buffer.from(record.otpHash),
      Buffer.from(expectedHash)
    );

    if (!isMatch) {
      // Increment attempt counter
      await prisma.oTPVerification.update({
        where: { id: record.id },
        data: { attempts: { increment: 1 } },
      });

      const remaining = record.maxAttempts - (record.attempts + 1);
      return {
        success: false,
        error: remaining > 0
          ? `Incorrect verification code. ${remaining} attempt(s) remaining.`
          : "Maximum verification attempts exceeded. Please request a new code.",
      };
    }

    // Mark consumed immediately
    await prisma.oTPVerification.update({
      where: { id: record.id },
      data: { consumedAt: now },
    });

    return {
      success: true,
      userId: record.userId || undefined,
    };
  }

  /**
   * Premium SM Jewellers Branded HTML Email Template
   */
  private getPremiumEmailHtml(otp: string, customerName?: string): string {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; background-color: #F5F0E7; margin: 0; padding: 30px; color: #202020; }
          .container { max-width: 540px; margin: 0 auto; background-color: #ffffff; border: 1px solid #C6A46C; border-radius: 6px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.05); }
          .header { background-color: #102C29; padding: 28px 20px; text-align: center; }
          .logo { font-size: 24px; font-weight: bold; color: #F5F0E7; letter-spacing: 2px; margin: 0; }
          .sub { color: #C6A46C; font-size: 10px; letter-spacing: 1.5px; text-transform: uppercase; margin-top: 5px; }
          .body { padding: 36px 30px; text-align: center; }
          .greeting { font-size: 16px; font-weight: 600; color: #102C29; margin-bottom: 12px; }
          .desc { font-size: 13px; color: #555555; line-height: 1.6; margin-bottom: 25px; }
          .otp-box { background-color: #F5F0E7; border: 2px dashed #C6A46C; border-radius: 8px; padding: 18px 24px; font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #102C29; display: inline-block; margin: 10px 0 25px 0; font-family: monospace; }
          .alert { font-size: 12px; color: #777777; margin-top: 15px; }
          .footer { background-color: #FAFAFA; border-top: 1px solid #ECECEC; padding: 18px 20px; text-align: center; font-size: 11px; color: #999999; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1 class="logo">SM JEWELLERS</h1>
            <div class="sub">Haute Joaillerie & 925 Sterling Silver Atelier</div>
          </div>
          <div class="body">
            <div class="greeting">Welcome to SM Jewellers${customerName ? `, ${customerName}` : ""}</div>
            <p class="desc">
              Please use the verification code below to authenticate your patron account.
            </p>
            <div class="otp-box">${otp}</div>
            <p class="alert">
              This verification code expires in <strong>5 minutes</strong>.<br>
              If you did not initiate this request, please disregard this email.
            </p>
          </div>
          <div class="footer">
            SM Jewellers Atelier • Johari Bazaar, Jaipur, Rajasthan<br>
            Secure Cryptographic Authentication
          </div>
        </div>
      </body>
      </html>
    `;
  }
}
