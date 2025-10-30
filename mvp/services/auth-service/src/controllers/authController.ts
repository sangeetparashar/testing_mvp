import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { db } from '../services/database';
import { JWTService } from '../services/jwt';
import { CreateUserRequest, AuthResponse } from '../models/User';
import { logger } from '../utils/logger';
import { sendEmail } from '../utils/email';
import { OutboxService } from '../services/outboxService';

export class AuthController {
  private readonly JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
  private readonly JWT_EXPIRES_IN = '24h';
  private readonly REFRESH_TOKEN_EXPIRES_IN = '7d';

  /**
   * Register a new user
   */
  async register(req: Request, res: Response) {
    try {
      const { email, handle, displayName, password }: CreateUserRequest = req.body;

      // Check if user already exists
      const existingUser = await db.findUserByEmail(email);
      if (existingUser) {
        return res.status(400).json({ error: 'User already exists' });
      }

      // Hash password
      const saltRounds = 10;
      const passwordHash = await bcrypt.hash(password, saltRounds);

      // Create user
      const user = await db.createUser({
        email,
        handle,
        displayName,
        password: passwordHash
      });

      // Generate tokens
      const accessToken = JWTService.generateAccessToken(user);
      const refreshToken = JWTService.generateRefreshToken(user);

      // Save refresh token
      await db.saveRefreshToken(user.id, refreshToken);

      // Write user created event to outbox
      await OutboxService.writeUserEvent(user.id, 'created', {
        email: user.email,
        handle: user.handle,
        displayName: user.displayName,
        status: user.status,
        createdAt: user.createdAt
      });

      const response: AuthResponse = {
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
    } catch (error) {
      console.error('Registration error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  /**
   * Login user with email/password
   */
  async login(req: Request, res: Response) {
    try {
      const { email, password } = req.body;

      // Find user
      const user = await db.findUserByEmail(email);
      if (!user) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      // Verify password
      const isValidPassword = await bcrypt.compare(password, user.passwordHash || '');
      if (!isValidPassword) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      // Generate tokens
      const accessToken = JWTService.generateAccessToken(user);
      const refreshToken = JWTService.generateRefreshToken(user);

      // Save refresh token
      await db.saveRefreshToken(user.id, refreshToken);

      // Write login event to outbox
      await OutboxService.writeAuthEvent(user.id, 'logged_in', {
        email: user.email,
        loginAt: new Date().toISOString()
      });

      const response: AuthResponse = {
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
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  /**
   * Refresh access token
   */
  async refreshToken(req: Request, res: Response) {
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
      const tokenResult = await db.findRefreshToken(refreshToken);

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
      const user = await db.findUserById(token.user_id);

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
      const { accessToken, refreshToken: newRefreshToken } = JWTService.generateTokens(user.id);

      // Revoke old refresh token and store new one
      await db.revokeRefreshToken(refreshToken);
      await db.saveRefreshToken(user.id, newRefreshToken);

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
    } catch (error) {
      logger.error('Token refresh failed', { error });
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
  async logout(req: Request, res: Response) {
    try {
      // @ts-ignore
      const userId = req.user?.id;
      const { refreshToken } = req.body;

      if (refreshToken) {
        // Revoke refresh token
        await db.revokeRefreshToken(refreshToken);
      }

      // Write logout event to outbox
      await OutboxService.writeAuthEvent(userId, 'logged_out', {
        logoutAt: new Date().toISOString()
      });

      logger.info('User logged out', { userId });

      res.json({
        success: true,
        message: 'Successfully logged out'
      });
    } catch (error) {
      logger.error('Logout failed', { error });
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
  async getProfile(req: Request, res: Response) {
    try {
      // @ts-ignore
      const userId = req.user?.id;

      const user = await db.findUserById(userId);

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
    } catch (error) {
      logger.error('Get profile failed', { error });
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
  async updateProfile(req: Request, res: Response) {
    try {
      // @ts-ignore
      const userId = req.user?.id;
      const { displayName, bio, avatarUrl } = req.body;

      await db.updateUserProfile(userId, displayName, bio, avatarUrl);

      // Write profile updated event to outbox
      await OutboxService.writeUserEvent(userId, 'profile_updated', {
        displayName,
        bio,
        avatarUrl,
        updatedAt: new Date().toISOString()
      });

      logger.info('Profile updated', { userId });

      res.json({
        success: true,
        message: 'Profile updated successfully'
      });
    } catch (error) {
      logger.error('Profile update failed', { error });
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
  async changePassword(req: Request, res: Response) {
    try {
      // @ts-ignore
      const userId = req.user?.id;
      const { currentPassword, newPassword } = req.body;

      // Get current password hash
      const user = await db.findUserById(userId);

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
      const isCurrentPasswordValid = await bcrypt.compare(
        currentPassword,
        user.passwordHash || ''
      );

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
      const hashedNewPassword = await bcrypt.hash(newPassword, saltRounds);

      // Update password
      await db.updateUserPassword(userId, hashedNewPassword);

      // Revoke all refresh tokens
      await db.revokeAllRefreshTokens(userId);

      // Write password changed event to outbox
      await OutboxService.writeUserEvent(userId, 'password_changed', {
        changedAt: new Date().toISOString()
      });

      logger.info('Password changed', { userId });

      res.json({
        success: true,
        message: 'Password changed successfully'
      });
    } catch (error) {
      logger.error('Password change failed', { error });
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
  async forgotPassword(req: Request, res: Response) {
    try {
      const { email } = req.body;

      // Check if user exists
      const user = await db.findUserByEmail(email);

      if (!user) {
        // Don't reveal if user exists or not
        return res.json({
          success: true,
          message: 'If an account exists, a password reset email has been sent'
        });
      }

      // Generate reset token
      const resetToken = uuidv4();
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

      // Store reset token
      await db.savePasswordResetToken(user.id, resetToken, expiresAt);

      // Send reset email
      const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;
      await sendEmail({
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
      await publishEvent('user.forgot_password', {
        userId: user.id,
        email: user.email,
        timestamp: new Date().toISOString()
      });

      logger.info('Password reset email sent', { userId: user.id, email });

      res.json({
        success: true,
        message: 'If an account exists, a password reset email has been sent'
      });
    } catch (error) {
      logger.error('Forgot password failed', { error });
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
  async resetPassword(req: Request, res: Response) {
    try {
      const { token, newPassword } = req.body;

      // Find valid reset token
      const resetToken = await db.findPasswordResetToken(token);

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
      const hashedNewPassword = await bcrypt.hash(newPassword, saltRounds);

      // Update password and mark token as used
      await db.resetPassword(resetToken.user_id, hashedNewPassword);
      await db.revokeAllRefreshTokens(resetToken.user_id);
      await db.markPasswordResetTokenAsUsed(token);

      // Publish password reset event
      // @ts-ignore
      await publishEvent('user.password_reset', {
        userId: resetToken.user_id,
        timestamp: new Date().toISOString()
      });

      logger.info('Password reset successful', { userId: resetToken.user_id });

      res.json({
        success: true,
        message: 'Password reset successfully'
      });
    } catch (error) {
      logger.error('Password reset failed', { error });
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
  async initiateGoogleOAuth(req: Request, res: Response) {
    // Implementation for Google OAuth
    res.json({ success: true, message: 'Google OAuth initiated' });
  }

  async handleGoogleOAuthCallback(req: Request, res: Response) {
    // Implementation for Google OAuth callback
    res.json({ success: true, message: 'Google OAuth callback handled' });
  }

  async initiateTwitterOAuth(req: Request, res: Response) {
    // Implementation for Twitter OAuth
    res.json({ success: true, message: 'Twitter OAuth initiated' });
  }

  async handleTwitterOAuthCallback(req: Request, res: Response) {
    // Implementation for Twitter OAuth callback
    res.json({ success: true, message: 'Twitter OAuth callback handled' });
  }

  async initiateDiscordOAuth(req: Request, res: Response) {
    // Implementation for Discord OAuth
    res.json({ success: true, message: 'Discord OAuth initiated' });
  }

  async handleDiscordOAuthCallback(req: Request, res: Response) {
    // Implementation for Discord OAuth callback
    res.json({ success: true, message: 'Discord OAuth callback handled' });
  }

  /**
   * Generate JWT tokens
   */
  private generateTokens(userId: string) {
    const accessToken = jwt.sign(
      { userId, type: 'access' },
      this.JWT_SECRET,
      { expiresIn: this.JWT_EXPIRES_IN }
    );

    const refreshToken = jwt.sign(
      { userId, type: 'refresh' },
      this.JWT_SECRET,
      { expiresIn: this.REFRESH_TOKEN_EXPIRES_IN }
    );

    return { accessToken, refreshToken };
  }
} 