import { Router } from 'express';
import {
  fetchEntities,
  fetchOverview,
  fetchUsers,
  updateCommentVisibility,
  updateReportStatus,
  updateTeamStatus,
  updateTournamentStatus,
  updateUserStatus,
} from '../controllers/adminController.js';
import { ROLES } from '../constants/roles.js';
import { authorizeRoles, protect } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect, authorizeRoles(ROLES.ADMIN));

router.get('/overview', fetchOverview);
router.get('/users', fetchUsers);
router.patch('/users/:id/status', updateUserStatus);
router.get('/entities', fetchEntities);
router.patch('/teams/:id/status', updateTeamStatus);
router.patch('/tournaments/:id/status', updateTournamentStatus);
router.patch('/comments/:id/visibility', updateCommentVisibility);
router.patch('/reports/:id', updateReportStatus);

export default router;
