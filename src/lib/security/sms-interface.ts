export interface SendSmsInput {
  mobileNumber: string; // E.164 formatted (+919876543210)
  otp: string;
  templateId?: string;
}

export interface ISmsProvider {
  name: string;
  sendOtp(input: SendSmsInput): Promise<{ success: boolean; messageId?: string; error?: string }>;
}
