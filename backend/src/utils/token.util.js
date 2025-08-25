import jwt from 'jsonwebtoken';
import { v4 } from 'uuid';
import env from '../config/env.config.js';

export const signAccessTokenAndSetCookie = (res, payload) => {
    const token = jwt.sign(payload, env.JWT_ACCESS_SECRET, {
        expiresIn: Number(env.JWT_ACCESS_EXPIRES_M) * 60 || '15m'
    });
    res.cookie('accessToken', token, {
        httpOnly: false, // Client side can access this cookie to set it in headers
        secure: env.NODE_ENV === 'production',
        maxAge: env.COOKIES_MAX_AGE * 24 * 60 * 60 * 1000, // Convert minutes to milliseconds
    });
    return token;
}

export const signRefreshTokenAndSetCookie = (res, payload) => {
    const token = jwt.sign(payload, env.JWT_REFRESH_SECRET, {
        expiresIn: Number(env.JWT_REFRESH_EXPIRES_D) * 24 * 60 * 60 || '7d'
    });
    res.cookie('refreshToken', token, {
        httpOnly: true,
        secure: env.NODE_ENV === 'production',
        maxAge: env.COOKIES_MAX_AGE * 24 * 60 * 60 * 1000, // Convert days to milliseconds
    });
    return token;
}

export const verifyAccessToken = (token) => {
    const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET);
    console.log('Decoded access token:', decoded);
    return jwt.verify(token, env.JWT_ACCESS_SECRET);
}

export const verifyRefreshToken = (token) => {
    return jwt.verify(token, env.JWT_REFRESH_SECRET);
}

export const newJti = () => {
    return v4();
}

export const newFamilyId = () => {
    return v4();
}