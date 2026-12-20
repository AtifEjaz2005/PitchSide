import { Router } from 'express';
import {
  getMyNotifications,
  readAllNotifications,
  readOneNotification,
  submitFeedback,
} from '../controllers/notificationController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/my', protect, getMyNotifications);
router.patch('/read-all', protect, readAllNotifications);
router.patch('/:id/read', protect, readOneNotification);
router.post('/feedback', protect, submitFeedback);

export default router;
