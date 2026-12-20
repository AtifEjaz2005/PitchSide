import { Router } from 'express';
import {
  getAssignedMatches,
  getMatchById,
  submitMatchReport,
  updateLineup,
} from '../controllers/matchController.js';
import { ROLES } from '../constants/roles.js';
import { authorizeRoles, protect } from '../middleware/authMiddleware.js';
import { handleValidationErrors } from '../middleware/validateMiddleware.js';
import { saveLineupValidator, submitMatchReportValidator } from '../validators/matchValidators.js';

const router = Router();

router.get('/assigned', protect, authorizeRoles(ROLES.MATCH_OFFICIAL, ROLES.ADMIN), getAssignedMatches);
router.get('/:id', getMatchById);
router.put('/:id/lineup', protect, saveLineupValidator, handleValidationErrors, updateLineup);
router.put(
  '/:id/report',
  protect,
  authorizeRoles(ROLES.MATCH_OFFICIAL, ROLES.TOURNAMENT_ORGANIZER, ROLES.ADMIN),
  submitMatchReportValidator,
  handleValidationErrors,
  submitMatchReport
);

export default router;
