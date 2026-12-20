import { sendSuccess } from '../utils/apiResponse.js';
import {
  createSponsorshipOffer,
  discoverPlayersForSponsorship,
  discoverTeamsForSponsorship,
  listMySponsorships,
  respondToSponsorshipOffer,
} from '../services/sponsorshipService.js';

export const discoverPlayers = async (req, res, next) => {
  try {
    const players = await discoverPlayersForSponsorship(req.query);
    return sendSuccess(res, 200, 'Ranked players retrieved.', { players });
  } catch (error) {
    next(error);
  }
};

export const discoverTeams = async (req, res, next) => {
  try {
    const teams = await discoverTeamsForSponsorship(req.query);
    return sendSuccess(res, 200, 'Teams retrieved.', { teams });
  } catch (error) {
    next(error);
  }
};

export const sendOffer = async (req, res, next) => {
  try {
    const offer = await createSponsorshipOffer(req.user, req.body);
    return sendSuccess(res, 201, 'Sponsorship offer sent.', { offer });
  } catch (error) {
    next(error);
  }
};

export const getMyOffers = async (req, res, next) => {
  try {
    const offers = await listMySponsorships(req.user._id);
    return sendSuccess(res, 200, 'Sponsorship offers retrieved.', { offers });
  } catch (error) {
    next(error);
  }
};

export const respondOffer = async (req, res, next) => {
  try {
    const { decision } = req.body;
    if (!['accepted', 'rejected', 'cancelled'].includes(decision)) {
      const err = new Error('Decision must be accepted, rejected, or cancelled.');
      err.statusCode = 400;
      throw err;
    }
    const offer = await respondToSponsorshipOffer(req.params.id, req.user, decision);
    return sendSuccess(res, 200, `Offer ${decision}.`, { offer });
  } catch (error) {
    next(error);
  }
};
