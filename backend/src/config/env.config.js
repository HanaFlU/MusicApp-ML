import dotenv from 'dotenv';
dotenv.config();

const env = {
    PORT: process.env.PORT || 3000,
    MONGO_URI: process.env.DB_URI,
    CLIENT_URL: process.env.CLIENT_URL || 'http://localhost:5173',
    API_PREFIX: process.env.API_PREFIX,
    ADMIN_PREFIX: process.env.ADMIN_PREFIX,
    NODE_ENV: process.env.NODE_ENV,
    CORS_WHITELIST: String(process.env.CORS_WHITELIST).split(','),
    MAX_SESSIONS: Number(process.env.MAX_SESSIONS),
    BCRYPT_ROUNDS: Number(process.env.BCRYPT_ROUNDS),

    JWT_ACCESS_SECRET: process.env.JWT_ACCESS_SECRET,
    JWT_ACCESS_EXPIRES_M: process.env.JWT_ACCESS_EXPIRES_M,
    JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET,
    JWT_REFRESH_EXPIRES_D: process.env.JWT_REFRESH_EXPIRES_D,
    COOKIES_MAX_AGE: process.env.COOKIES_MAX_AGE,

    EMAIL_TOKEN_EXPIRES_H: process.env.EMAIL_TOKEN_EXPIRES_H,

    SMTP_HOST: process.env.SMTP_HOST,
    SMTP_PORT: process.env.SMTP_PORT,
    SMTP_SECURE: process.env.SMTP_SECURE,
    SMTP_USER: process.env.SMTP_USER,
    SMTP_PASS: process.env.SMTP_PASS,
    FROM_EMAIL: process.env.FROM_EMAIL,

};
export default env;