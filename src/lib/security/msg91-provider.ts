import { ISmsProvider, SendSmsInput } from "./sms-interface";

/**
 * MSG91 SMS Provider Implementation for Indian Mobile Numbers
 * API: POST https://control.msg91.com/api/v5/otp
 * Auth Header: authkey: MSG91_AUTH_KEY
 */
export class Msg91SmsProvider implements ISmsProvider {
  name = "MSG91";
  private authKey: string;
  private templateId: string;
  private senderId: string;

  constructor() {
    this.authKey = process.env.MSG91_AUTH_KEY || "";
    this.templateId = process.env.MSG91_TEMPLATE_ID || "";
    this.senderId = process.env.MSG91_SENDER_ID || "SMJEWL";
  }

  /**
   * Normalizes Indian and global mobile numbers to clean E.164 without spaces/dashes
   */
  public static normalizeMobile(mobile: string): string {
    let clean = mobile.replace(/[^\d+]/g, "");
    if (!clean.startsWith("+")) {
      if (clean.length === 10) {
        clean = "+91" + clean;
      } else if (clean.startsWith("91") && clean.length === 12) {
        clean = "+" + clean;
      } else if (clean.startsWith("0") && clean.length === 11) {
        clean = "+91" + clean.substring(1);
      } else {
        clean = "+" + clean;
      }
    }
    return clean;
  }

  async sendOtp(input: SendSmsInput): Promise<{ success: boolean; messageId?: string; error?: string }> {
    const normalizedMobile = Msg91SmsProvider.normalizeMobile(input.mobileNumber);

    if (!this.authKey) {
      console.warn(`[Msg91SmsProvider] MSG91_AUTH_KEY is not set. Simulating SMS OTP delivery to ${normalizedMobile}`);
      return { success: true, messageId: `sim_msg91_${Date.now()}` };
    }

    try {
      // MSG91 OTP API requires country code + mobile without the '+' sign
      const mobileForMsg91 = normalizedMobile.replace("+", "");
      const template = input.templateId || this.templateId;

      const url = `https://control.msg91.com/api/v5/otp?template_id=${encodeURIComponent(
        template
      )}&mobile=${encodeURIComponent(mobileForMsg91)}&authkey=${encodeURIComponent(
        this.authKey
      )}&otp=${encodeURIComponent(input.otp)}`;

      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "authkey": this.authKey,
        },
      });

      if (!res.ok) {
        const errorText = await res.text();
        return { success: false, error: `MSG91 API error ${res.status}: ${errorText}` };
      }

      const outcome = await res.json();
      if (outcome.type === "error") {
        return { success: false, error: outcome.message || "Failed to deliver OTP via MSG91" };
      }

      return { success: true, messageId: outcome.message || outcome.request_id || "msg91_sent" };
    } catch (err: any) {
      return { success: false, error: err.message || "Failed to reach MSG91 SMS gateway" };
    }
  }
}
