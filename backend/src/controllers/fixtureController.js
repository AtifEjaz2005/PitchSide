import { sendSuccess } from '../utils/apiResponse.js';
import {
  createFixtureRecord,
  generateTournamentFixtures,
  listFixtures,
  updateFixtureRecord,
} from '../services/fixtureService.js';

export const createFixture = async (req, res, next) => {
  try {
    const match = await createFixtureRecord(req.user, req.body);
    return sendSuccess(res, 201, 'Match fixture scheduled successfully.', { match });
  } catch (error) {
    next(error);
  }
};

export const getFixtures = async (req, res, next) => {
  try {
    const matches = await listFixtures(req.query);
    return sendSuccess(res, 200, 'Fixtures retrieved.', { matches });
  } catch (error) {
    next(error);
  }
};

export const updateFixture = async (req, res, next) => {
  try {
    const match = await updateFixtureRecord(req.params.id, req.user, req.body);
    return sendSuccess(res, 200, 'Fixture updated.', { match });
  } catch (error) {
    next(error);
  }
};

export const cancelFixture = async (req, res, next) => {
  try {
    const match = await updateFixtureRecord(req.params.id, req.user, { status: 'cancelled' });
    return sendSuccess(res, 200, 'Fixture cancelled.', { match });
  } catch (error) {
    next(error);
  }
};

export const generateFixtures = async (req, res, next) => {
  try {
    const created = await generateTournamentFixtures(req.params.tournamentId, req.user, req.body);
    return sendSuccess(res, 201, `${created.length} fixtures generated automatically.`, {
      count: created.length,
    });
  } catch (error) {
    next(error);
  }
};
