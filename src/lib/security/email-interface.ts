export interface SendEmailInput {
  toEmail: string;
  toName: string;
  subject: string;
  htmlContent: string;
  textContent?: string;
}

export interface IEmailProvider {
  name: string;
  sendEmail(input: SendEmailInput): Promise<{ success: boolean; messageId?: string; error?: string }>;
}
