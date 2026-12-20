import { Router } from 'express';
import {
  editComment,
  getMatchComments,
  postMatchComment,
  removeComment,
  reportComment,
} from '../controllers/commentController.js';
import { protect } from '../middleware/authMiddleware.js';
import { handleValidationErrors } from '../middleware/validateMiddleware.js';
import { commentValidator, reportCommentValidator } from '../validators/communityValidators.js';

const router = Router();

router.get('/match/:matchId', getMatchComments);
router.post('/match/:matchId', protect, commentValidator, handleValidationErrors, postMatchComment);
router.put('/:id', protect, commentValidator, handleValidationErrors, editComment);
router.delete('/:id', protect, removeComment);
router.post('/:id/report', protect, reportCommentValidator, handleValidationErrors, reportComment);

export default router;
