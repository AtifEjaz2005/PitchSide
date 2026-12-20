import { Router } from 'express';
import {
  register,
  login,
  logout,
  getMe,
  changePassword,
  forgotPassword,
  resetPassword,
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authLimiter } from '../middleware/rateLimitMiddleware.js';
import { handleValidationErrors } from '../middleware/validateMiddleware.js';
import {
  registerValidator,
  loginValidator,
  changePasswordValidator,
  forgotPasswordValidator,
  resetPasswordValidator,
} from '../validators/authValidators.js';

const router = Router();

router.post('/register', authLimiter, registerValidator, handleValidationErrors, register);
router.post('/login', authLimiter, loginValidator, handleValidationErrors, login);
router.post('/logout', logout);
router.get('/me', protect, getMe);
router.put('/change-password', protect, changePasswordValidator, handleValidationErrors, changePassword);
router.post('/forgot-password', authLimiter, forgotPasswordValidator, handleValidationErrors, forgotPassword);
router.post('/reset-password', authLimiter, resetPasswordValidator, handleValidationErrors, resetPassword);

export default router;
