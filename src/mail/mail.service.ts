import { Injectable } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private transporter = nodemailer.createTransport({
    service: 'gmail', // yoki SMTP sozlamalari
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  async sendVerificationCode(email: string, code: string) {
    await this.transporter.sendMail({
      from: '"LMS Platform" <noreply@lms.com>',
      to: email,
      subject: 'Ro\'yxatdan o\'tishni tasdiqlash',
      text: `Sizning tasdiqlash kodingiz: ${code}. Amal qilish muddati 5 daqiqa.`,
    });
  }
}