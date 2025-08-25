import jwt from 'jsonwebtoken';

import env from '../config/env.config.js';
import ApiError from '../utils/apiError.util.js';
import User from '../models/user.model.js';
import Role from '../models/role.model.js';
import Permission from '../models/permission.model.js';
import { verifyAccessToken } from '../utils/token.util.js';


export const protect = (req, res, next) => {
    if (
        req.headers.authorization &&
        req.headers.authorization.startsWith("Bearer")
    ) {
        const token = req.headers.authorization.split(" ")[1];
        try {
            // Verify the token
            const decoded = verifyAccessToken(token);
            req.user = decoded;
            return next();
        } catch (error) {
            return next(
                new ApiError(401, "Not authorized, token failed")
            );
        }

    };
    // If no token is provided
    return next(
        new ApiError(401, "Not authorized, no token provided")
    );

};

export const checkPermission = (requiredPermissions = []) => {
    return async (req, res, next) => {
        try {
            if (!req.user) {
                return next(
                    new ApiError(401, "Unauthorized")
                );
            }
            const userId = req.user.userId;
            const user = await User.findById(userId).populate({
                path: 'role',
                model: Role,
                populate: {
                    path: 'permissions',
                    model: Permission
                }
            });
            if (!user || !user.role) {
                return next(
                    new ApiError(401, "Unauthorized")
                );
            }
            // Check permission
            const userPermissions = user.role.permissions || [];
            // Array.every() return true if condition is true for all elements
            // Array.some() return true if condition is true for at least one element
            const hasPermission = requiredPermissions.every(permission =>
                userPermissions.some(userPermission => userPermission.permission === permission)
            );
            if (!hasPermission) {
                return next(
                    new ApiError(403, `Forbidden: You do not have the required permission: ${permission}`)
                );
            }

            next();
        } catch (error) {
            return next(
                new ApiError(500, "Internal Server Error")
            );
        }

    };
};

