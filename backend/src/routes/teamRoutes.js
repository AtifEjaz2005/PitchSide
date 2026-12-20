import { Router } from 'express';
import {
  createTeam,
  getMyTeams,
  getTeamById,
  getTeams,
  invitePlayer,
  joinTeamRequest,
  removeMember,
  respondInvitation,
  updateMember,
  updateTeam,
  uploadTeamLogo,
} from '../controllers/teamController.js';
import { ROLES } from '../constants/roles.js';
import { authorizeRoles, protect } from '../middleware/authMiddleware.js';
import { uploadImage } from '../middleware/uploadMiddleware.js';
import { handleValidationErrors } from '../middleware/validateMiddleware.js';
import {
  createTeamValidator,
  invitePlayerValidator,
  updateMemberValidator,
  updateTeamValidator,
} from '../validators/teamValidators.js';

const router = Router();

router.get('/', getTeams);
router.get('/my', protect, getMyTeams);
router.get('/:id', getTeamById);

router.post(
  '/',
  protect,
  authorizeRoles(ROLES.TEAM_MANAGER, ROLES.ADMIN),
  createTeamValidator,
  handleValidationErrors,
  createTeam
);
router.put('/:id', protect, updateTeamValidator, handleValidationErrors, updateTeam);
router.post('/:id/logo', protect, uploadImage.single('logo'), uploadTeamLogo);
router.post('/:id/invite', protect, invitePlayerValidator, handleValidationErrors, invitePlayer);
router.post('/:id/join-request', protect, joinTeamRequest);
router.put('/:id/invitations/:invitationId', protect, respondInvitation);
router.put('/:id/roster/:memberId', protect, updateMemberValidator, handleValidationErrors, updateMember);
router.delete('/:id/roster/:memberId', protect, removeMember);

export default router;
