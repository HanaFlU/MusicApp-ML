import Joi from 'joi';

export const createPermissionSchema = Joi.object({
    permission: Joi.string().required().messages({
        'any.required': 'Permission là bắt buộc'
    })
});

export const updatePermissionSchema = Joi.object({
    permission: Joi.string().required().messages({
        'string.base': 'Permission phải là một chuỗi',
        'any.required': 'Permission là bắt buộc'
    })
}).required().messages({
    'object.base': 'Cần cung cấp thông tin để cập nhật'
});

