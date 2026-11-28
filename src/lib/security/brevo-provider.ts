import { IEmailProvider, SendEmailInput } from "./email-interface";

/**
 * Brevo (formerly Sendinblue) Transactional Email Provider
 * API: POST https://api.brevo.com/v3/smtp/email
 * Header: api-key: BREVO_API_KEY
 */
export class BrevoEmailProvider implements IEmailProvider {
  name = "Brevo";
  private apiKey: string;
  private senderEmail: string;
  private senderName: string;

  constructor() {
    this.apiKey = process.env.BREVO_API_KEY || "";
    this.senderEmail = process.env.BREVO_SENDER_EMAIL || "orders@smjewellers.com";
    this.senderName = process.env.BREVO_SENDER_NAME || "SM Jewellers Atelier";
  }

  async sendEmail(input: SendEmailInput): Promise<{ success: boolean; messageId?: string; error?: string }> {
    if (!this.apiKey) {
      console.warn(`[BrevoEmailProvider] BREVO_API_KEY is not set. Simulating delivery to ${input.toEmail}`);
      return { success: true, messageId: `sim_brevo_${Date.now()}` };
    }

    try {
      const payload = {
        sender: { name: this.senderName, email: this.senderEmail },
        to: [{ email: input.toEmail, name: input.toName }],
        subject: input.subject,
        htmlContent: input.htmlContent,
        textContent: input.textContent || input.subject,
      };

      const res = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: {
          "api-key": this.apiKey,
          "Content-Type": "application/json",
          "Accept": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errorText = await res.text();
        return { success: false, error: `Brevo API HTTP ${res.status}: ${errorText}` };
      }

      const data = await res.json();
      return { success: true, messageId: data.messageId };
    } catch (err: any) {
      return { success: false, error: err.message || "Failed to reach Brevo email service" };
    }
  }
}
