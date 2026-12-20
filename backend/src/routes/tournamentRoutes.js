import { Router } from 'express';
import {
  createTournament,
  getTournamentById,
  getTournaments,
  registerTeam,
  updateTournament,
  withdrawTeam,
} from '../controllers/tournamentController.js';
import { ROLES } from '../constants/roles.js';
import { authorizeRoles, protect } from '../middleware/authMiddleware.js';
import { handleValidationErrors } from '../middleware/validateMiddleware.js';
import { createTournamentValidator, updateTournamentValidator } from '../validators/tournamentValidators.js';

const router = Router();

router.get('/', getTournaments);
router.get('/:id', getTournamentById);
router.post(
  '/',
  protect,
  authorizeRoles(ROLES.TOURNAMENT_ORGANIZER, ROLES.ADMIN),
  createTournamentValidator,
  handleValidationErrors,
  createTournament
);
router.put(
  '/:id',
  protect,
  authorizeRoles(ROLES.TOURNAMENT_ORGANIZER, ROLES.ADMIN),
  updateTournamentValidator,
  handleValidationErrors,
  updateTournament
);
router.post('/:id/register-team', protect, registerTeam);
router.delete('/:id/teams/:teamId', protect, withdrawTeam);

export default router;
