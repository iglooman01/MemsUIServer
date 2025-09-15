import { MailerooClient, EmailAddress } from 'maileroo-sdk';

if (!process.env.MAILEROO_API_KEY) {
  console.warn("MAILEROO_API_KEY environment variable not set. Email sending will be disabled.");
}

const mailService = process.env.MAILEROO_API_KEY 
  ? new MailerooClient(process.env.MAILEROO_API_KEY)
  : null;

interface EmailParams {
  to: string;
  from?: string;
  subject: string;
  text?: string;
  html?: string;
}

export async function sendOtpEmail(email: string, otpCode: string): Promise<boolean> {
  // If no API key is set, log the OTP for development
  if (!mailService) {
    console.log(`OTP for ${email}: ${otpCode}`);
    return true;
  }

  try {
    await mailService.sendBasicEmail({
      from: new EmailAddress((process.env.FROM_EMAIL as string) || 'noreply@memestake.com'),
      to: [new EmailAddress(email)],
      subject: 'Your MemeStake OTP Code',
      plain: `Your OTP code is: ${otpCode}. This code expires in 10 minutes.`,
      html: `
        <div style="max-width: 600px; margin: 0 auto; padding: 20px; font-family: Arial, sans-serif;">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #06b6d4; margin: 0;">MemeStake</h1>
            <p style="color: #64748b; margin: 10px 0;">Your One-Time Password</p>
          </div>
          
          <div style="background: linear-gradient(135deg, #06b6d4 0%, #10b981 100%); padding: 30px; border-radius: 12px; text-align: center; margin: 30px 0;">
            <h2 style="color: white; margin: 0 0 10px 0; font-size: 32px; letter-spacing: 8px;">${otpCode}</h2>
            <p style="color: white; margin: 0; opacity: 0.9;">Enter this code to verify your email</p>
          </div>
          
          <div style="text-align: center; margin: 30px 0;">
            <p style="color: #64748b; margin: 0;">This code expires in 10 minutes</p>
            <p style="color: #64748b; margin: 10px 0;">If you didn't request this code, please ignore this email</p>
          </div>
          
          <div style="border-top: 1px solid #e2e8f0; padding-top: 20px; text-align: center; margin-top: 40px;">
            <p style="color: #94a3b8; font-size: 12px; margin: 0;">
              © 2024 MemeStake. All rights reserved.
            </p>
          </div>
        </div>
      `,
    });
    return true;
  } catch (error) {
    console.error('Maileroo email error:', error);
    return false;
  }
}

export async function sendEmail(params: EmailParams): Promise<boolean> {
  if (!mailService) {
    console.log(`Email would be sent to: ${params.to}`);
    console.log(`Subject: ${params.subject}`);
    console.log(`Content: ${params.text || params.html}`);
    return true;
  }

  try {
    await mailService.sendBasicEmail({
      from: new EmailAddress(params.from || 'noreply@memestake.com'),
      to: [new EmailAddress(params.to)],
      subject: params.subject,
      plain: params.text,
      html: params.html,
    });
    return true;
  } catch (error) {
    console.error('Maileroo email error:', error);
    return false;
  }
}