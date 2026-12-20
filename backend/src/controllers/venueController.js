import { sendSuccess } from '../utils/apiResponse.js';
import { createVenueRecord, listVenues, updateVenueRecord } from '../services/venueService.js';

export const createVenue = async (req, res, next) => {
  try {
    const venue = await createVenueRecord(req.user._id, req.body);
    return sendSuccess(res, 201, 'Venue created successfully.', { venue });
  } catch (error) {
    next(error);
  }
};

export const getVenues = async (req, res, next) => {
  try {
    const venues = await listVenues(req.query);
    return sendSuccess(res, 200, 'Venues retrieved.', { venues });
  } catch (error) {
    next(error);
  }
};

export const updateVenue = async (req, res, next) => {
  try {
    const venue = await updateVenueRecord(req.params.id, req.body);
    return sendSuccess(res, 200, 'Venue updated successfully.', { venue });
  } catch (error) {
    next(error);
  }
};
