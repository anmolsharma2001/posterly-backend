import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class EmailService {
  private transporter: nodemailer.Transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST || 'smtp.gmail.com',
      port: Number(process.env.EMAIL_PORT) || 587,
      secure: false,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
  }

  private getUploadLink(token: string): string {
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    return `${frontendUrl}/upload?token=${token}`;
  }

  private isMock(): boolean {
    const user = process.env.EMAIL_USER;
    return !user || user === 'your-email@gmail.com';
  }

  async sendUploadEmail(email: string, name: string, token: string): Promise<void> {
    const uploadLink = this.getUploadLink(token);

    if (this.isMock()) {
      Logger.log(`[MOCK EMAIL] To: ${email} | Subject: Upload your photo | Link: ${uploadLink}`, 'EmailService');
      return;
    }

    await this.transporter.sendMail({
      from: process.env.EMAIL_FROM || `Poster Portal <${process.env.EMAIL_USER}>`,
      to: email,
      subject: `Upload your photo for ${name}'s Poster`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0f172a; color: #e2e8f0; padding: 32px; border-radius: 16px;">
          <div style="text-align: center; margin-bottom: 32px;">
            <div style="display: inline-block; background: linear-gradient(135deg, #4f46e5, #7c3aed); width: 56px; height: 56px; border-radius: 12px; line-height: 56px; font-size: 24px;">🎉</div>
            <h2 style="color: #ffffff; margin: 16px 0 8px;">Poster Asset Portal</h2>
            <p style="color: #94a3b8; margin: 0;">Upload your photo for birthday & anniversary posters</p>
          </div>
          <div style="background: #1e293b; border-radius: 12px; padding: 24px; margin-bottom: 24px; border: 1px solid #334155;">
            <p style="color: #e2e8f0; font-size: 16px;">Hi <strong>${name}</strong>,</p>
            <p style="color: #94a3b8;">Please upload your photo so the design team can create beautiful birthday and anniversary posters for you!</p>
          </div>
          <div style="text-align: center; margin: 32px 0;">
            <a href="${uploadLink}" style="background: linear-gradient(135deg, #4f46e5, #7c3aed); color: white; padding: 14px 32px; border-radius: 10px; text-decoration: none; font-weight: 600; font-size: 15px; display: inline-block;">
              📸 Upload My Photo
            </a>
          </div>
          <p style="color: #475569; font-size: 12px; text-align: center;">This link is valid for 72 hours. If you need a new link, contact your HR team.</p>
        </div>
      `,
    });
  }

  async sendReminderEmail(email: string, name: string, token: string, occasion: string, daysLeft: number): Promise<void> {
    const uploadLink = this.getUploadLink(token);
    const occasionIcon = occasion === 'Birthday' ? '🎂' : '🥂';

    if (this.isMock()) {
      Logger.log(`[MOCK EMAIL] To: ${email} | Subject: Reminder for ${occasion} | Link: ${uploadLink}`, 'EmailService');
      return;
    }

    await this.transporter.sendMail({
      from: process.env.EMAIL_FROM || `Poster Portal <${process.env.EMAIL_USER}>`,
      to: email,
      subject: `⏰ Reminder: Upload your photo — ${occasion} in ${daysLeft} day${daysLeft !== 1 ? 's' : ''}!`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0f172a; color: #e2e8f0; padding: 32px; border-radius: 16px;">
          <div style="text-align: center; margin-bottom: 32px;">
            <div style="font-size: 48px;">${occasionIcon}</div>
            <h2 style="color: #ffffff; margin: 16px 0 8px;">Reminder: Photo Needed!</h2>
            <p style="color: #94a3b8; margin: 0;">Your ${occasion} poster is being prepared</p>
          </div>
          <div style="background: #1e293b; border-radius: 12px; padding: 24px; margin-bottom: 24px; border: 1px solid #334155;">
            <p style="color: #e2e8f0;">Hi <strong>${name}</strong>,</p>
            <p style="color: #94a3b8;">Your <strong>${occasion}</strong> is in <strong style="color: #f59e0b">${daysLeft} day${daysLeft !== 1 ? 's' : ''}</strong>! Please upload your photo so the team can create your poster in time.</p>
            <p style="color: #94a3b8; font-size: 14px;">If you don't upload a new photo, your previous photo (if available) will be used.</p>
          </div>
          <div style="text-align: center; margin: 32px 0;">
            <a href="${uploadLink}" style="background: linear-gradient(135deg, #4f46e5, #7c3aed); color: white; padding: 14px 32px; border-radius: 10px; text-decoration: none; font-weight: 600; font-size: 15px; display: inline-block;">
              📸 Upload My Photo Now
            </a>
          </div>
          <p style="color: #475569; font-size: 12px; text-align: center;">This link is valid for 72 hours. If you need a new link, contact your HR team.</p>
        </div>
      `,
    });
  }
}
