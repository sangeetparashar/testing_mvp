"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthController = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const uuid_1 = require("uuid");
const database_1 = require("../services/database");
const jwt_1 = require("../services/jwt");
const logger_1 = require("../utils/logger");
const email_1 = require("../utils/email");
const kafka_1 = require("../config/kafka");
class AuthController {
    constructor() {
        this.JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
        this.JWT_EXPIRES_IN = '24h';
        this.REFRESH_TOKEN_EXPIRES_IN = '7d';
    }
    /**
     * Register a new user
     */
    async register(req, res) {
        try {
            const { email, handle, displayName, password } = req.body;
            // Check if user already exists
            const existingUser = await database_1.db.findUserByEmail(email);
            if (existingUser) {
                return res.status(400).json({ error: 'User already exists' });
            }
            // Hash password
            const saltRounds = 10;
            const passwordHash = await bcryptjs_1.default.hash(password, saltRounds);
            // Create user
            const user = await database_1.db.createUser({
                email,
                handle,
                displayName,
                password: passwordHash
            });
            // Generate tokens
            const accessToken = jwt_1.JWTService.generateAccessToken(user);
            const refreshToken = jwt_1.JWTService.generateRefreshToken(user);
            // Save refresh token
            await database_1.db.saveRefreshToken(user.id, refreshToken);
            const response = {
                user: {
                    id: user.id,
                    email: user.email,
                    handle: user.handle,
                    displayName: user.displayName,
                    status: user.status,
                    createdAt: user.createdAt,
                    updatedAt: user.updatedAt
                },
                accessToken,
                refreshToken
            };
            res.status(201).json(response);
        }
        catch (error) {
            console.error('Registration error:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }
    /**
     * Login user with email/password
     */
    async login(req, res) {
        try {
            const { email, password } = req.body;
            // Find user
            const user = await database_1.db.findUserByEmail(email);
            if (!user) {
                return res.status(401).json({ error: 'Invalid credentials' });
            }
            // Verify password
            const isValidPassword = await bcryptjs_1.default.compare(password, user.passwordHash || '');
            if (!isValidPassword) {
                return res.status(401).json({ error: 'Invalid credentials' });
            }
            // Generate tokens
            const accessToken = jwt_1.JWTService.generateAccessToken(user);
            const refreshToken = jwt_1.JWTService.generateRefreshToken(user);
            // Save refresh token
            await database_1.db.saveRefreshToken(user.id, refreshToken);
            const response = {
                user: {
                    id: user.id,
                    email: user.email,
                    handle: user.handle,
                    displayName: user.displayName,
                    status: user.status,
                    createdAt: user.createdAt,
                    updatedAt: user.updatedAt
                },
                accessToken,
                refreshToken
            };
            res.json(response);
        }
        catch (error) {
            console.error('Login error:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }
    /**
     * Refresh access token
     */
    async refreshToken(req, res) {
        try {
            const { refreshToken } = req.body;
            if (!refreshToken) {
                return res.status(400).json({
                    success: false,
                    error: {
                        code: 'MISSING_TOKEN',
                        message: 'Refresh token is required'
                    }
                });
            }
            // Verify refresh token
            const tokenResult = await database_1.db.findRefreshToken(refreshToken);
            if (!tokenResult) {
                return res.status(401).json({
                    success: false,
                    error: {
                        code: 'INVALID_TOKEN',
                        message: 'Invalid refresh token'
                    }
                });
            }
            const token = tokenResult;
            // Check if token is expired
            if (new Date() > new Date(token.expires_at)) {
                return res.status(401).json({
                    success: false,
                    error: {
                        code: 'TOKEN_EXPIRED',
                        message: 'Refresh token has expired'
                    }
                });
            }
            // Get user
            const user = await database_1.db.findUserById(token.user_id);
            if (!user) {
                return res.status(401).json({
                    success: false,
                    error: {
                        code: 'USER_NOT_FOUND',
                        message: 'User not found'
                    }
                });
            }
            // Generate new tokens
            const { accessToken, refreshToken: newRefreshToken } = jwt_1.JWTService.generateTokens(user.id);
            // Revoke old refresh token and store new one
            await database_1.db.revokeRefreshToken(refreshToken);
            await database_1.db.saveRefreshToken(user.id, newRefreshToken);
            res.json({
                success: true,
                data: {
                    user: {
                        id: user.id,
                        email: user.email,
                        handle: user.handle,
                        displayName: user.displayName,
                        status: user.status
                    },
                    tokens: {
                        accessToken,
                        refreshToken: newRefreshToken
                    }
                }
            });
        }
        catch (error) {
            logger_1.logger.error('Token refresh failed', { error });
            res.status(500).json({
                success: false,
                error: {
                    code: 'REFRESH_FAILED',
                    message: 'Failed to refresh token'
                }
            });
        }
    }
    /**
     * Logout user
     */
    async logout(req, res) {
        try {
            // @ts-ignore
            const userId = req.user?.id;
            const { refreshToken } = req.body;
            if (refreshToken) {
                // Revoke refresh token
                await database_1.db.revokeRefreshToken(refreshToken);
            }
            // Publish logout event
            // @ts-ignore
            await (0, kafka_1.publishEvent)('user.logged_out', {
                userId,
                timestamp: new Date().toISOString()
            });
            logger_1.logger.info('User logged out', { userId });
            res.json({
                success: true,
                message: 'Successfully logged out'
            });
        }
        catch (error) {
            logger_1.logger.error('Logout failed', { error });
            res.status(500).json({
                success: false,
                error: {
                    code: 'LOGOUT_FAILED',
                    message: 'Failed to logout'
                }
            });
        }
    }
    /**
     * Get user profile
     */
    async getProfile(req, res) {
        try {
            // @ts-ignore
            const userId = req.user?.id;
            const user = await database_1.db.findUserById(userId);
            if (!user) {
                return res.status(404).json({
                    success: false,
                    error: {
                        code: 'USER_NOT_FOUND',
                        message: 'User not found'
                    }
                });
            }
            res.json({
                success: true,
                data: {
                    id: user.id,
                    email: user.email,
                    handle: user.handle,
                    displayName: user.displayName,
                    status: user.status,
                    bio: user.bio,
                    avatarUrl: user.avatarUrl,
                    socialLinks: user.socialLinks,
                    walletAddress: user.walletAddress,
                    createdAt: user.createdAt
                }
            });
        }
        catch (error) {
            logger_1.logger.error('Get profile failed', { error });
            res.status(500).json({
                success: false,
                error: {
                    code: 'PROFILE_FETCH_FAILED',
                    message: 'Failed to fetch profile'
                }
            });
        }
    }
    /**
     * Update user profile
     */
    async updateProfile(req, res) {
        try {
            // @ts-ignore
            const userId = req.user?.id;
            const { displayName, bio, avatarUrl } = req.body;
            await database_1.db.updateUserProfile(userId, displayName, bio, avatarUrl);
            // Publish profile updated event
            // @ts-ignore
            await (0, kafka_1.publishEvent)('user.profile_updated', {
                userId,
                displayName,
                bio,
                avatarUrl,
                timestamp: new Date().toISOString()
            });
            logger_1.logger.info('Profile updated', { userId });
            res.json({
                success: true,
                message: 'Profile updated successfully'
            });
        }
        catch (error) {
            logger_1.logger.error('Profile update failed', { error });
            res.status(500).json({
                success: false,
                error: {
                    code: 'PROFILE_UPDATE_FAILED',
                    message: 'Failed to update profile'
                }
            });
        }
    }
    /**
     * Change password
     */
    async changePassword(req, res) {
        try {
            // @ts-ignore
            const userId = req.user?.id;
            const { currentPassword, newPassword } = req.body;
            // Get current password hash
            const user = await database_1.db.findUserById(userId);
            if (!user) {
                return res.status(404).json({
                    success: false,
                    error: {
                        code: 'USER_NOT_FOUND',
                        message: 'User not found'
                    }
                });
            }
            // Verify current password
            const isCurrentPasswordValid = await bcryptjs_1.default.compare(currentPassword, user.passwordHash || '');
            if (!isCurrentPasswordValid) {
                return res.status(400).json({
                    success: false,
                    error: {
                        code: 'INVALID_PASSWORD',
                        message: 'Current password is incorrect'
                    }
                });
            }
            // Hash new password
            const saltRounds = 12;
            const hashedNewPassword = await bcryptjs_1.default.hash(newPassword, saltRounds);
            // Update password
            await database_1.db.updateUserPassword(userId, hashedNewPassword);
            // Revoke all refresh tokens
            await database_1.db.revokeAllRefreshTokens(userId);
            // Publish password changed event
            // @ts-ignore
            await (0, kafka_1.publishEvent)('user.password_changed', {
                userId,
                timestamp: new Date().toISOString()
            });
            logger_1.logger.info('Password changed', { userId });
            res.json({
                success: true,
                message: 'Password changed successfully'
            });
        }
        catch (error) {
            logger_1.logger.error('Password change failed', { error });
            res.status(500).json({
                success: false,
                error: {
                    code: 'PASSWORD_CHANGE_FAILED',
                    message: 'Failed to change password'
                }
            });
        }
    }
    /**
     * Forgot password
     */
    async forgotPassword(req, res) {
        try {
            const { email } = req.body;
            // Check if user exists
            const user = await database_1.db.findUserByEmail(email);
            if (!user) {
                // Don't reveal if user exists or not
                return res.json({
                    success: true,
                    message: 'If an account exists, a password reset email has been sent'
                });
            }
            // Generate reset token
            const resetToken = (0, uuid_1.v4)();
            const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
            // Store reset token
            await database_1.db.savePasswordResetToken(user.id, resetToken, expiresAt);
            // Send reset email
            const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;
            await (0, email_1.sendEmail)({
                to: user.email,
                subject: 'Reset Your Password',
                template: 'password-reset',
                data: {
                    name: user.displayName,
                    resetUrl
                }
            });
            // Publish forgot password event
            // @ts-ignore
            await (0, kafka_1.publishEvent)('user.forgot_password', {
                userId: user.id,
                email: user.email,
                timestamp: new Date().toISOString()
            });
            logger_1.logger.info('Password reset email sent', { userId: user.id, email });
            res.json({
                success: true,
                message: 'If an account exists, a password reset email has been sent'
            });
        }
        catch (error) {
            logger_1.logger.error('Forgot password failed', { error });
            res.status(500).json({
                success: false,
                error: {
                    code: 'FORGOT_PASSWORD_FAILED',
                    message: 'Failed to process password reset request'
                }
            });
        }
    }
    /**
     * Reset password
     */
    async resetPassword(req, res) {
        try {
            const { token, newPassword } = req.body;
            // Find valid reset token
            const resetToken = await database_1.db.findPasswordResetToken(token);
            if (!resetToken) {
                return res.status(400).json({
                    success: false,
                    error: {
                        code: 'INVALID_TOKEN',
                        message: 'Invalid or expired reset token'
                    }
                });
            }
            // Check if token is expired
            if (new Date() > new Date(resetToken.expires_at)) {
                return res.status(400).json({
                    success: false,
                    error: {
                        code: 'TOKEN_EXPIRED',
                        message: 'Reset token has expired'
                    }
                });
            }
            // Hash new password
            const saltRounds = 12;
            const hashedNewPassword = await bcryptjs_1.default.hash(newPassword, saltRounds);
            // Update password and mark token as used
            await database_1.db.resetPassword(resetToken.user_id, hashedNewPassword);
            await database_1.db.revokeAllRefreshTokens(resetToken.user_id);
            await database_1.db.markPasswordResetTokenAsUsed(token);
            // Publish password reset event
            // @ts-ignore
            await (0, kafka_1.publishEvent)('user.password_reset', {
                userId: resetToken.user_id,
                timestamp: new Date().toISOString()
            });
            logger_1.logger.info('Password reset successful', { userId: resetToken.user_id });
            res.json({
                success: true,
                message: 'Password reset successfully'
            });
        }
        catch (error) {
            logger_1.logger.error('Password reset failed', { error });
            res.status(500).json({
                success: false,
                error: {
                    code: 'PASSWORD_RESET_FAILED',
                    message: 'Failed to reset password'
                }
            });
        }
    }
    /**
     * OAuth handlers
     */
    async initiateGoogleOAuth(req, res) {
        // Implementation for Google OAuth
        res.json({ success: true, message: 'Google OAuth initiated' });
    }
    async handleGoogleOAuthCallback(req, res) {
        // Implementation for Google OAuth callback
        res.json({ success: true, message: 'Google OAuth callback handled' });
    }
    async initiateTwitterOAuth(req, res) {
        // Implementation for Twitter OAuth
        res.json({ success: true, message: 'Twitter OAuth initiated' });
    }
    async handleTwitterOAuthCallback(req, res) {
        // Implementation for Twitter OAuth callback
        res.json({ success: true, message: 'Twitter OAuth callback handled' });
    }
    async initiateDiscordOAuth(req, res) {
        // Implementation for Discord OAuth
        res.json({ success: true, message: 'Discord OAuth initiated' });
    }
    async handleDiscordOAuthCallback(req, res) {
        // Implementation for Discord OAuth callback
        res.json({ success: true, message: 'Discord OAuth callback handled' });
    }
    /**
     * Generate JWT tokens
     */
    generateTokens(userId) {
        const accessToken = jsonwebtoken_1.default.sign({ userId, type: 'access' }, this.JWT_SECRET, { expiresIn: this.JWT_EXPIRES_IN });
        const refreshToken = jsonwebtoken_1.default.sign({ userId, type: 'refresh' }, this.JWT_SECRET, { expiresIn: this.REFRESH_TOKEN_EXPIRES_IN });
        return { accessToken, refreshToken };
    }
}
exports.AuthController = AuthController;
