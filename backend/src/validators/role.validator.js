import Joi from 'joi';

export const createRoleSchema = Joi.object({
    name: Joi.string().required().messages({
        'any.required': 'Name là bắt buộc'
    }),
    permissions: Joi.array().items(Joi.string()).required().messages({
        'any.required': 'Permissions là bắt buộc'
    })
});

export const updateRoleSchema = Joi.object({
    name: Joi.string().required().messages({
        'any.required': 'Name là bắt buộc'
    }),
    permissions: Joi.array().items(Joi.string()).required().min(1).messages({
        'array.min': 'Permissions phải có ít nhất một phần tử',
        'any.required': 'Permissions là bắt buộc'
    })
}).required().messages({
    'object.base': 'Cần cung cấp thông tin để cập nhật'
});

