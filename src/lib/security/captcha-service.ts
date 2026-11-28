/**
 * Cloudflare Turnstile Server-side Verification Service
 * Documentation: https://developers.cloudflare.com/turnstile/get-started/server-side-validation/
 */
export interface TurnstileVerifyResponse {
  success: boolean;
  challenge_ts?: string;
  hostname?: string;
  "error-codes"?: string[];
  action?: string;
  cdata?: string;
}

export class CaptchaService {
  private static instance: CaptchaService;
  private secretKey: string;

  private constructor() {
    this.secretKey = process.env.TURNSTILE_SECRET_KEY || "";
  }

  public static getInstance(): CaptchaService {
    if (!CaptchaService.instance) {
      CaptchaService.instance = new CaptchaService();
    }
    return CaptchaService.instance;
  }

  /**
   * Verify Turnstile token against Cloudflare's siteverify endpoint.
   * Never trust frontend validation alone.
   */
  public async verifyToken(token: string, remoteIp?: string): Promise<{ success: boolean; error?: string }> {
    if (!token) {
      return { success: false, error: "CAPTCHA token missing. Please complete the security check." };
    }

    // If not configured, allow development bypass if explicitly allowed or test token
    if (!this.secretKey) {
      console.warn("[CaptchaService] TURNSTILE_SECRET_KEY not set. Operating in development fallback mode.");
      if (token === "dummy-captcha-test-token" || process.env.NODE_ENV !== "production") {
        return { success: true };
      }
      return { success: false, error: "CAPTCHA service configuration missing" };
    }

    try {
      const formData = new URLSearchParams();
      formData.append("secret", this.secretKey);
      formData.append("response", token);
      if (remoteIp) {
        formData.append("remoteip", remoteIp);
      }

      const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
        method: "POST",
        body: formData,
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
      });

      if (!res.ok) {
        return { success: false, error: `Cloudflare Turnstile HTTP error: ${res.status}` };
      }

      const outcome: TurnstileVerifyResponse = await res.json();

      if (!outcome.success) {
        const errorCodes = outcome["error-codes"]?.join(", ") || "invalid-input-response";
        return { success: false, error: `CAPTCHA verification failed: ${errorCodes}` };
      }

      return { success: true };
    } catch (err: any) {
      console.error("[CaptchaService] Verification exception:", err.message);
      return { success: false, error: "Failed to communicate with CAPTCHA provider" };
    }
  }
}
