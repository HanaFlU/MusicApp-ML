import Joi from 'joi';

export const signupSchema = Joi.object({
    email: Joi.string().email().required().messages({
        'string.email': 'Email không hợp lệ',
        'any.required': 'Email là bắt buộc'
    }),
    password: Joi.string().min(6).max(32).required().messages({
        'string.min': 'Mật khẩu phải có ít nhất 6 ký tự',
        'string.max': 'Mật khẩu không được vượt quá 32 ký tự',
        'any.required': 'Mật khẩu là bắt buộc'
    }),
    name: Joi.string().required().messages({
        'any.required': 'Name là bắt buộc'
    }),
    roleId: Joi.string().optional().messages({
        'string.base': 'Role ID phải là một chuỗi',
    }),
})

export const loginSchema = Joi.object({
    email: Joi.string().email().required().messages({
        'string.email': 'Email không hợp lệ',
        'any.required': 'Email là bắt buộc'
    }),
    password: Joi.string().min(6).required().messages({
        'string.min': 'Mật khẩu phải có ít nhất 6 ký tự',
        'any.required': 'Mật khẩu là bắt buộc'
    }),
})

export const verifyEmailSchema = Joi.object({
    emailVerificationCode: Joi.string().min(6).max(6).required().messages({
        'string.min': 'Mã xác minh email phải có 6 ký tự',
        'string.max': 'Mã xác minh email phải có 6 ký tự',
        'any.required': 'Mã xác minh email là bắt buộc'
    }),
})

export const refreshTokenSchema = Joi.object({
    accessToken: Joi.string().required().messages({
        'any.required': 'Access token là bắt buộc'
    }),
    refreshToken: Joi.string().required().messages({
        'any.required': 'Refresh token là bắt buộc'
    })
})

export const logoutSchema = Joi.object({
    accessToken: Joi.string().required().messages({
        'any.required': 'Access token là bắt buộc'
    }),
    refreshToken: Joi.string().required().messages({
        'any.required': 'Refresh token là bắt buộc'
    })
})

export const logoutAllSchema = Joi.object({
    accessToken: Joi.string().required().messages({
        'any.required': 'Access token là bắt buộc'
    }),
    refreshToken: Joi.string().required().messages({
        'any.required': 'Refresh token là bắt buộc'
    })
})
