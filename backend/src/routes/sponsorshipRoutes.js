import { Router } from 'express';
import {
  discoverPlayers,
  discoverTeams,
  getMyOffers,
  respondOffer,
  sendOffer,
} from '../controllers/sponsorshipController.js';
import { ROLES } from '../constants/roles.js';
import { authorizeRoles, protect } from '../middleware/authMiddleware.js';
import { handleValidationErrors } from '../middleware/validateMiddleware.js';
import { sponsorshipOfferValidator } from '../validators/communityValidators.js';

const router = Router();

router.get('/discover/players', discoverPlayers);
router.get('/discover/teams', discoverTeams);
router.get('/my', protect, getMyOffers);
router.post(
  '/',
  protect,
  authorizeRoles(ROLES.SPONSOR, ROLES.ADMIN),
  sponsorshipOfferValidator,
  handleValidationErrors,
  sendOffer
);
router.patch('/:id/respond', protect, respondOffer);

export default router;
