import nodemailer from 'nodemailer';
import env from './env.config.js';

export const transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: Number(env.SMTP_PORT),
    secure: env.SMTP_SECURE === 'true', // true for 465, false for other ports
    auth: {
        user: env.SMTP_USER,
        pass: env.SMTP_PASS,
    }
});

export async function verifyMailer() {
    try {
        await transporter.verify();
        console.log('SMTP ready');
    } catch (err) {
        console.error('SMTP error:', err.message);
    }
}