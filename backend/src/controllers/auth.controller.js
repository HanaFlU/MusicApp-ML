import mongoose from 'mongoose';

import User from '../models/user.model.js';
import Role from '../models/role.model.js';
import Session from '../models/session.model.js';
import env from '../config/env.config.js';
import ApiError from '../utils/apiError.util.js';
import { hash, compare } from '../utils/hash.util.js';
import { newFamilyId, newJti, signAccessTokenAndSetCookie, signRefreshTokenAndSetCookie, verifyRefreshToken } from '../utils/token.util.js';
import { sendVerificationCodeEmail } from '../services/mail.service.js';


const getClientInfo = (req) => {
    return {
        ip: req.headers['x-forwarded-for'] || req.connection.remoteAddress,
        userAgent: req.headers['user-agent'] || 'unknown'
    }
}

const AuthController = {
    signup: async (req, res, next) => {
        const { email, password, name, roleId } = req.body;
        try {
            const existedUser = await User.findOne({ email });
            if (existedUser) {
                return next(
                    new ApiError(400, "Email already exists")
                );
            }
            const passwordHash = await hash(password);
            const emailVerificationCode = Math.floor(Math.random() * 900000 + 100000).toString();
            const emailVerificationCodeHash = await hash(emailVerificationCode, 10);

            // Find role
            let role;
            if (roleId) {
                role = await Role.findById(roleId);
                if (!role) return res.status(400).json({ message: "Invalid roleId" });
            } else {
                role = await Role.findOne({ name: "User" }); // mặc định
            }
            console.log("Role found:", role);
            const newUser = new User({
                email,
                passwordHash,
                name,
                role: role._id,
                emailVerificationCodeHash,
                emailVerificationCodeExpiry: Date.now() + Number(env.EMAIL_TOKEN_EXPIRES_H) * 60 * 60 * 1000, // 1 day
            });
            await sendVerificationCodeEmail(newUser.email, emailVerificationCode);
            await newUser.save();

            return res.status(201).json({
                success: true,
                message: "Signup successfully. Please check your email to verify your account.",
                userId: newUser._id,
                role: role.name
            })
        } catch (error) {
            console.error("Error during signup:", error);
            return next(
                new ApiError(500, "Internal server error")
            );
        }
    },

    verifyEmail: async (req, res, next) => {
        const { userId } = req.params;
        const { emailVerificationCode } = req.body;
        if (!mongoose.Types.ObjectId.isValid(userId)) {
            return next(
                new ApiError(400, "Invalid User ID")
            );
        }
        if (!userId) {
            return next(
                new ApiError(400, "User ID is required")
            );
        }
        try {
            const user = await User.findById(userId);
            if (!user) {
                return next(
                    new ApiError(404, "User not found")
                );
            }
            if (user.isEmailVerified) {
                return next(
                    new ApiError(400, "Email already verified")
                );
            }
            if (!user.emailVerificationCodeExpiry || user.emailVerificationCodeExpiry < Date.now()) {
                return next(
                    new ApiError(400, "Email verification code has expired")
                );
            }

            const ok = await compare(emailVerificationCode, user.emailVerificationCodeHash);
            if (!ok) {
                return next(
                    new ApiError(400, "Invalid email verification code")
                );
            }
            user.isEmailVerified = true;
            user.emailVerificationCodeHash = undefined;
            user.emailVerificationCodeExpiry = undefined;
            await user.save();

            return res.status(200).json({
                success: true,
                message: "Email verified successfully",
            });
        } catch (error) {
            console.error("Error during email verification:", error);
            return next(
                new ApiError(500, "Internal server error")
            );
        }
    },

    login: async (req, res, next) => {
        const { email, password } = req.body;
        try {
            const user = await User.findOne({ email }).populate('role');
            if (!user) {
                return res.status(400).json({ message: "Invalid email or password" });
            }
            if (!user.isEmailVerified) {
                return res.status(400).json({ message: "Email not verified" });
            }
            const isPasswordValid = await compare(password, user.passwordHash);
            if (!isPasswordValid) {
                return res.status(400).json({ message: "Invalid email or password" });
            }
            const familyId = newFamilyId();
            const jti = newJti();
            const { ip, userAgent } = getClientInfo(req);
            const accessToken = signAccessTokenAndSetCookie(res, {
                userId: user._id,
            });
            const refreshToken = signRefreshTokenAndSetCookie(res, {
                userId: user._id,
                jti,
                familyId
            });
            const refreshTokenHash = await hash(refreshToken);

            await Session.create({
                userId: user._id,
                jti,
                familyId,
                refreshTokenHash,
                ip,
                userAgent
            })

            user.lastLogin = Date.now();
            await user.save();

            return res.status(200).json({
                success: true,
                message: "Login successful",
                user: {
                    id: user._id,
                    email: user.email,
                    name: user.name,
                    role: user.role.name,
                },
                accessToken
            });
        } catch (error) {
            console.error("Error during login:", error);
            return next(
                new ApiError(500, "Internal server error")
            );
        }
    },

    refreshToken: async (req, res, next) => {
        // new idea: refresh token rotation + revoke chain
        try {
            const { refreshToken } = req.cookies;
            if (!refreshToken) {
                return next(new ApiError(401, "Refresh token is required"));
            }

            // Verify the refresh token in the request
            let payload;
            try {
                payload = verifyRefreshToken(refreshToken);
            } catch (error) {
                return next(new ApiError(401, "Refresh token is invalid/exprired"));
            }

            const { userId, jti, familyId } = payload;
            const session = await Session.findOne({ userId, jti, familyId });

            // Case 1: Session not found => reuse or recret key is leaked (hackedToken)
            if (!session) {
                await Session.find({ userId, familyId, revokedAt: null },
                    {
                        $set: {
                            revokedAt: new Date()
                        }
                    }
                );
                res.clearCookie('accessToken');
                res.clearCookie('refreshToken');
                return next(
                    new ApiError(401, "Token reuse detected (no session). Family revoked.")
                )
            }

            //Case 2: Token is revoked/used/replaced => reuse
            if (session.revokedAt || session.usedAt || session.replacedBy) {
                await Session.find({ userId, familyId, revokedAt: null },
                    {
                        $set: {
                            revokedAt: new Date()
                        }
                    }
                );
                res.clearCookie('accessToken');
                res.clearCookie('refreshToken');
                return next(
                    new ApiError(401, "Token reuse detected. Family revoked.")
                )
            }

            // Case 3: Not match with database
            const isMatch = await compare(refreshToken, session.refreshTokenHash);
            if (!isMatch) {
                await Session.find({ userId, familyId, revokedAt: null },
                    {
                        $set: {
                            revokedAt: new Date()
                        }
                    }
                );
                res.clearCookie('accessToken');
                res.clearCookie('refreshToken');
                return next(
                    new ApiError(401, "Token mismacth. Family revoked.")
                )
            }

            // Pass all case => rotate
            const newRefreshTokenJti = newJti();
            const accessToken = signAccessTokenAndSetCookie(res, {
                userId
            });
            const newRefreshToken = signRefreshTokenAndSetCookie(res, {
                userId,
                jti: newRefreshTokenJti,
                familyId
            });
            const newRefreshTokenHash = await hash(newRefreshToken);
            const { ip, userAgent } = getClientInfo(req);

            // Mark that old session is used and replaced by new jti
            await Session.updateOne(
                { _id: session._id },
                {
                    $set: {
                        usedAt: new Date(),
                        replacedBy: newRefreshTokenJti
                    }
                }
            )

            // Create new session
            await Session.create({
                userId,
                jti: newRefreshTokenJti,
                familyId,
                refreshTokenHash: newRefreshTokenHash,
                userAgent,
                ip
            })

            return res.status(200).json({
                success: true,
                message: "Refresh token successful",
                accessToken
            });
        } catch (error) {
            console.error("Error during refresh token:", error);
            return next(new ApiError(500, "Internal server error"));
        }
    },

    logout: async (req, res, next) => {
        const { refreshToken } = req.cookies;

        try {
            const { userId, familyId, jti } = verifyRefreshToken(refreshToken);
            await Session.updateOne(
                { userId, familyId, jti, revokedAt: null },
                {
                    $set: {
                        revokedAt: new Date()
                    }
                }
            )
            res.clearCookie('refreshToken', {

            });
            res.clearCookie('accessToken');
            return res.status(200).json({
                success: true,
                massage: "Logout successfully!"
            })
        } catch (error) {
            console.log("Error during logout: ", error);
            return next(new ApiError(500, "Internal server error"));
        }
    },

    logoutAll: async (req, res, next) => {
        const { refreshToken } = req.cookies;

        try {
            const { userId, familyId, jti } = verifyRefreshToken(refreshToken);
            await Session.updateMany(
                { userId, familyId, revokedAt: null },
                {
                    $set: {
                        revokedAt: new Date()
                    }
                }
            )
            res.clearCookie('refreshToken');
            res.clearCookie('accessToken');
            return res.status(200).json({
                success: true,
                massage: "Logout from all devices successfully!"
            })
        } catch (error) {
            console.log("Error during logout all: ", error);
            return next(new ApiError(500, "Internal server error"));
        }
    },

    getMe: async (req, res, next) => {
        const { userId } = req.user;

        if (!mongoose.Types.ObjectId.isValid(userId)) {
            return next(new ApiError(400, "Invalid User ID"));
        }

        try {
            const user = await User.findById(userId).populate('role');
            if (!user) {
                return next(new ApiError(404, "User not found"));
            }

            return res.status(200).json({
                success: true,
                user: {
                    id: user._id,
                    email: user.email,
                    name: user.name,
                    role: user.role.name,
                    lastLogin: user.lastLogin,
                }
            });
        } catch (error) {
            console.error("Error getting user info:", error);
            return next(new ApiError(500, "Internal server error"));
        }
    },
}

export default AuthController;