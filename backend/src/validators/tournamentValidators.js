import { body } from 'express-validator';

export const createTournamentValidator = [
  body('name').trim().isLength({ min: 3, max: 80 }).withMessage('Name must be 3–80 characters'),
  body('location').trim().isLength({ min: 2, max: 100 }).withMessage('Location is required'),
  body('format').optional().isIn(['league', 'knockout', 'group_knockout']).withMessage('Invalid format'),
  body('startDate').isISO8601().withMessage('Valid start date is required'),
  body('endDate').isISO8601().withMessage('Valid end date is required'),
  body('maxTeams').optional().isInt({ min: 2, max: 64 }).withMessage('Max teams must be 2–64'),
];

export const updateTournamentValidator = [
  body('name').optional().trim().isLength({ min: 3, max: 80 }).withMessage('Name must be 3–80 characters'),
  body('format').optional().isIn(['league', 'knockout', 'group_knockout']).withMessage('Invalid format'),
  body('status').optional().isIn(['upcoming', 'ongoing', 'completed']).withMessage('Invalid status'),
  body('maxTeams').optional().isInt({ min: 2, max: 64 }).withMessage('Max teams must be 2–64'),
];

export const createVenueValidator = [
  body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Venue name must be 2–80 characters'),
  body('city').trim().isLength({ min: 2, max: 60 }).withMessage('City is required'),
  body('surface').optional().isIn(['grass', 'turf', 'futsal']).withMessage('Invalid surface type'),
  body('capacity').optional().isInt({ min: 0 }).withMessage('Capacity must be non-negative'),
];
