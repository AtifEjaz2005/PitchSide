import { Router } from 'express';
import { createVenue, getVenues, updateVenue } from '../controllers/venueController.js';
import { ROLES } from '../constants/roles.js';
import { authorizeRoles, protect } from '../middleware/authMiddleware.js';
import { handleValidationErrors } from '../middleware/validateMiddleware.js';
import { createVenueValidator } from '../validators/tournamentValidators.js';

const router = Router();

router.get('/', getVenues);
router.post(
  '/',
  protect,
  authorizeRoles(ROLES.TOURNAMENT_ORGANIZER, ROLES.ADMIN),
  createVenueValidator,
  handleValidationErrors,
  createVenue
);
router.put(
  '/:id',
  protect,
  authorizeRoles(ROLES.TOURNAMENT_ORGANIZER, ROLES.ADMIN),
  updateVenue
);

export default router;
