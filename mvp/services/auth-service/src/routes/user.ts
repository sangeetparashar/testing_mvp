// @ts-nocheck
import { Router } from 'express';
import { AuthController } from '../controllers/authController';
import { authMiddleware } from '../middleware/auth';

const router = Router();
const authController = new AuthController();

// Protected routes
router.use(authMiddleware);

// Get user profile
router.get('/profile', authController.getProfile.bind(authController));

// Update user profile
router.put('/profile', authController.updateProfile.bind(authController));

export default router; 