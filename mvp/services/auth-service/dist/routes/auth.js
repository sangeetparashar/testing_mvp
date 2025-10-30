"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authRoutes = void 0;
// @ts-nocheck
const express_1 = require("express");
const express_validator_1 = require("express-validator");
const authController_1 = require("../controllers/authController");
const auth_1 = require("../middleware/auth");
const express_rate_limit_1 = require("express-rate-limit");
const router = (0, express_1.Router)();
exports.authRoutes = router;
const authController = new authController_1.AuthController();
// Rate limiting for auth endpoints
const authLimiter = (0, express_rate_limit_1.rateLimit)({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5, // limit each IP to 5 requests per windowMs for auth endpoints
    message: 'Too many authentication attempts, please try again later.',
    standardHeaders: true,
    legacyHeaders: false,
});
// Register new user
router.post('/register', [
    (0, express_validator_1.body)('email').isEmail().normalizeEmail(),
    (0, express_validator_1.body)('password').isLength({ min: 8 }),
    (0, express_validator_1.body)('handle').optional().isLength({ min: 3, max: 30 }),
], async (req, res, next) => {
    try {
        const errors = (0, express_validator_1.validationResult)(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'Invalid input data',
                    details: errors.array()
                }
            });
        }
        // @ts-ignore
        const result = await authController.register(req.body);
        res.status(201).json({
            success: true,
            data: result
        });
    }
    catch (error) {
        next(error);
    }
});
// Login with email/password
router.post('/login', [
    (0, express_validator_1.body)('email').isEmail().normalizeEmail(),
    (0, express_validator_1.body)('password').notEmpty(),
], authLimiter, async (req, res, next) => {
    try {
        const errors = (0, express_validator_1.validationResult)(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'Invalid input data',
                    details: errors.array()
                }
            });
        }
        // @ts-ignore
        const result = await authController.login(req.body);
        res.json({
            success: true,
            data: result
        });
    }
    catch (error) {
        next(error);
    }
});
// OAuth routes
router.get('/oauth/google', authController.initiateGoogleOAuth);
router.get('/oauth/google/callback', authController.handleGoogleOAuthCallback);
router.get('/oauth/twitter', authController.initiateTwitterOAuth);
router.get('/oauth/twitter/callback', authController.handleTwitterOAuthCallback);
router.get('/oauth/discord', authController.initiateDiscordOAuth);
router.get('/oauth/discord/callback', authController.handleDiscordOAuthCallback);
// Refresh token
router.post('/refresh', [
    (0, express_validator_1.body)('refreshToken').notEmpty(),
], async (req, res, next) => {
    try {
        const errors = (0, express_validator_1.validationResult)(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'Invalid input data',
                    details: errors.array()
                }
            });
        }
        // @ts-ignore
        const result = await authController.refreshToken(req.body.refreshToken);
        res.json({
            success: true,
            data: result
        });
    }
    catch (error) {
        next(error);
    }
});
// Logout
router.post('/logout', auth_1.authenticateJWT, async (req, res, next) => {
    try {
        // @ts-ignore
        await authController.logout(req.user.id);
        res.json({
            success: true,
            message: 'Successfully logged out'
        });
    }
    catch (error) {
        next(error);
    }
});
// Get current user profile
router.get('/profile', auth_1.authenticateJWT, async (req, res, next) => {
    try {
        // @ts-ignore
        const profile = await authController.getProfile(req.user.id);
        res.json({
            success: true,
            data: profile
        });
    }
    catch (error) {
        next(error);
    }
});
// Update user profile
router.put('/profile', auth_1.authenticateJWT, [
    (0, express_validator_1.body)('displayName').optional().isLength({ min: 1, max: 100 }),
    (0, express_validator_1.body)('bio').optional().isLength({ max: 500 }),
    (0, express_validator_1.body)('avatarUrl').optional().isURL(),
], async (req, res, next) => {
    try {
        const errors = (0, express_validator_1.validationResult)(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'Invalid input data',
                    details: errors.array()
                }
            });
        }
        // @ts-ignore
        const result = await authController.updateProfile(req.user.id, req.body);
        res.json({
            success: true,
            data: result
        });
    }
    catch (error) {
        next(error);
    }
});
// Change password
router.put('/password', auth_1.authenticateJWT, [
    (0, express_validator_1.body)('currentPassword').notEmpty(),
    (0, express_validator_1.body)('newPassword').isLength({ min: 8 }),
], async (req, res, next) => {
    try {
        const errors = (0, express_validator_1.validationResult)(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'Invalid input data',
                    details: errors.array()
                }
            });
        }
        // @ts-ignore
        await authController.changePassword(req.user.id, req.body);
        res.json({
            success: true,
            message: 'Password changed successfully'
        });
    }
    catch (error) {
        next(error);
    }
});
// Forgot password
router.post('/forgot-password', [
    (0, express_validator_1.body)('email').isEmail().normalizeEmail(),
], authLimiter, async (req, res, next) => {
    try {
        const errors = (0, express_validator_1.validationResult)(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'Invalid input data',
                    details: errors.array()
                }
            });
        }
        // @ts-ignore
        await authController.forgotPassword(req.body.email);
        res.json({
            success: true,
            message: 'Password reset email sent'
        });
    }
    catch (error) {
        next(error);
    }
});
// Reset password
router.post('/reset-password', [
    (0, express_validator_1.body)('token').notEmpty(),
    (0, express_validator_1.body)('newPassword').isLength({ min: 8 }),
], async (req, res, next) => {
    try {
        const errors = (0, express_validator_1.validationResult)(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'Invalid input data',
                    details: errors.array()
                }
            });
        }
        await authController.resetPassword(req.body.token, req.body.newPassword);
        res.json({
            success: true,
            message: 'Password reset successfully'
        });
    }
    catch (error) {
        next(error);
    }
});
