import { Router } from 'express';
import {
  getMyInvitations,
  getPlayers,
  getUserById,
  updateProfile,
  uploadAvatar,
} from '../controllers/userController.js';
import { protect } from '../middleware/authMiddleware.js';
import { uploadImage } from '../middleware/uploadMiddleware.js';
import { handleValidationErrors } from '../middleware/validateMiddleware.js';
import { updateProfileValidator } from '../validators/userValidators.js';

const router = Router();

router.get('/', getPlayers);
router.get('/me/invitations', protect, getMyInvitations);
router.put('/me/profile', protect, updateProfileValidator, handleValidationErrors, updateProfile);
router.post('/me/avatar', protect, uploadImage.single('avatar'), uploadAvatar);
router.get('/:id', getUserById);

export default router;
