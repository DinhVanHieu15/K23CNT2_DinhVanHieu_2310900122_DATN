import { Router } from 'express';
import {
  register,
  login,
  getMe,
  logout,
  uploadAvatar,
  updateProfile,
  forgotPasswordEmail,
  verifyResetCode,
  resetPassword
} from '../controllers/authController';
import { authenticateToken, requireAuthenticated } from '../auth/middleware';
import { upload, handleUploadError } from '../middleware/uploadMiddleware';

const router = Router();

router.post(['/auth/register', '/auth/signup', '/api/auth/register', '/api/auth/signup'], register);
router.post(['/auth/login', '/api/auth/login'], login);
router.get(['/auth/me', '/api/auth/me', '/users/me'], authenticateToken, requireAuthenticated, getMe);
router.post(['/auth/logout', '/api/auth/logout'], logout);

router.post(
  ['/auth/avatar', '/api/auth/avatar'],
  authenticateToken,
  requireAuthenticated,
  upload.single('avatar'),
  handleUploadError,
  uploadAvatar
);
router.put(['/auth/profile', '/api/auth/profile'], authenticateToken, requireAuthenticated, updateProfile);

router.post(['/auth/forgot-password', '/api/auth/forgot-password'], forgotPasswordEmail);
router.post(['/auth/verify-reset-code', '/api/auth/verify-reset-code'], verifyResetCode);
router.post(['/auth/reset-password', '/api/auth/reset-password'], resetPassword);

export default router;
