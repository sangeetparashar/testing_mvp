// @ts-nocheck
import { Router } from 'express';
import { AuthController } from '../controllers/authController';
import { authMiddleware } from '../middleware/auth';

const router = Router();
const authController = new AuthController();

// Public routes
router.post('/register', authController.register.bind(authController));
router.post('/login', authController.login.bind(authController));
router.post('/refresh', authController.refreshToken.bind(authController));
router.post('/forgot-password', authController.forgotPassword.bind(authController));
router.post('/reset-password', authController.resetPassword.bind(authController));

// OAuth routes
router.get('/google', authController.initiateGoogleOAuth.bind(authController));
router.get('/google/callback', authController.handleGoogleOAuthCallback.bind(authController));
router.get('/twitter', authController.initiateTwitterOAuth.bind(authController));
router.get('/twitter/callback', authController.handleTwitterOAuthCallback.bind(authController));
router.get('/discord', authController.initiateDiscordOAuth.bind(authController));
router.get('/discord/callback', authController.handleDiscordOAuthCallback.bind(authController));

// Protected routes
router.use(authMiddleware);
router.get('/profile', authController.getProfile.bind(authController));
router.put('/profile', authController.updateProfile.bind(authController));
router.put('/change-password', authController.changePassword.bind(authController));
router.post('/logout', authController.logout.bind(authController));

export default router; 