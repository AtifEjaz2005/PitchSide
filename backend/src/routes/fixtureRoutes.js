import { Router } from 'express';
import {
  cancelFixture,
  createFixture,
  generateFixtures,
  getFixtures,
  updateFixture,
} from '../controllers/fixtureController.js';
import { ROLES } from '../constants/roles.js';
import { authorizeRoles, protect } from '../middleware/authMiddleware.js';
import { handleValidationErrors } from '../middleware/validateMiddleware.js';
import {
  createFixtureValidator,
  generateFixturesValidator,
  updateFixtureValidator,
} from '../validators/fixtureValidators.js';

const router = Router();

router.get('/', getFixtures);
router.post(
  '/',
  protect,
  authorizeRoles(ROLES.TOURNAMENT_ORGANIZER, ROLES.ADMIN),
  createFixtureValidator,
  handleValidationErrors,
  createFixture
);
router.post(
  '/generate/:tournamentId',
  protect,
  authorizeRoles(ROLES.TOURNAMENT_ORGANIZER, ROLES.ADMIN),
  generateFixturesValidator,
  handleValidationErrors,
  generateFixtures
);
router.put(
  '/:id',
  protect,
  authorizeRoles(ROLES.TOURNAMENT_ORGANIZER, ROLES.ADMIN),
  updateFixtureValidator,
  handleValidationErrors,
  updateFixture
);
router.patch(
  '/:id/cancel',
  protect,
  authorizeRoles(ROLES.TOURNAMENT_ORGANIZER, ROLES.ADMIN),
  cancelFixture
);

export default router;
