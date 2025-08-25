import express from 'express';
import AuthController from '../controllers/auth.controller.js';
import { validate } from '../middlewares/validate.middleware.js';
import { loginSchema, logoutAllSchema, logoutSchema, refreshTokenSchema, signupSchema, verifyEmailSchema } from '../validators/auth.validator.js';
import { protect } from '../middlewares/auth.middleware.js';
import { sourceMap } from '../utils/constants.util.js';

const router = express.Router();

router.post("/signup", validate(signupSchema), AuthController.signup);
router.post("/verify-email/:userId", validate(verifyEmailSchema), AuthController.verifyEmail);
router.post("/login", validate(loginSchema), AuthController.login);
router.post("/refresh-token", validate(refreshTokenSchema, sourceMap.cookies), AuthController.refreshToken);
router.post("/logout", validate(logoutSchema, sourceMap.cookies), AuthController.logout);
router.post("/logout-all", validate(logoutAllSchema, sourceMap.cookies), AuthController.logoutAll);
router.get("/me", protect, AuthController.getMe);

export default router;