import env from "../config/env.config.js";
import { transporter } from "../config/mailer.config.js";
import ApiError from "../utils/apiError.util.js";

export async function sendVerificationCodeEmail(userEmail, emailVerificationCode) {
    try {
        const mailOptions = {
            from: env.SMTP_USER,
            to: userEmail,
            subject: 'Mã xác nhận email của bạn',
            html: `<p>Your verification code is: <strong>${emailVerificationCode}</strong></p>`,
        };
        await transporter.sendMail(mailOptions);
    } catch (error) {
        console.error('Error sending verification code email:', error);
        return next(new ApiError(500, 'Failed to send verification code email'));
    }
}

