import { body } from 'express-validator';

export const createFixtureValidator = [
  body('tournamentId').isMongoId().withMessage('Valid tournament is required'),
  body('teamA').isMongoId().withMessage('Valid Team A is required'),
  body('teamB').isMongoId().withMessage('Valid Team B is required'),
  body('venueId').isMongoId().withMessage('Valid venue is required'),
  body('scheduledAt').isISO8601().withMessage('Valid match date & time is required'),
  body('durationMinutes').optional().isInt({ min: 30, max: 180 }).withMessage('Duration must be 30–180 mins'),
  body('officialId').optional({ values: 'falsy' }).isMongoId().withMessage('Invalid official ID'),
];

export const updateFixtureValidator = [
  body('venueId').optional().isMongoId().withMessage('Invalid venue ID'),
  body('scheduledAt').optional().isISO8601().withMessage('Invalid date & time'),
  body('durationMinutes').optional().isInt({ min: 30, max: 180 }).withMessage('Duration must be 30–180 mins'),
  body('officialId').optional({ values: 'falsy' }).isMongoId().withMessage('Invalid official ID'),
  body('status').optional().isIn(['scheduled', 'postponed', 'cancelled']).withMessage('Invalid status'),
];

export const generateFixturesValidator = [
  body('venueId').isMongoId().withMessage('Default venue is required to generate fixtures'),
  body('startDate').isISO8601().withMessage('Valid start date & time is required'),
  body('daysBetweenRounds').optional().isInt({ min: 1, max: 30 }).withMessage('Days gap must be 1–30'),
];
