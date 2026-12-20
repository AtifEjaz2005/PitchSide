import { body } from 'express-validator';
import { PLAYER_POSITIONS } from '../constants/roles.js';

export const createTeamValidator = [
  body('name').trim().isLength({ min: 2, max: 60 }).withMessage('Team name must be 2–60 characters'),
  body('shortCode')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ min: 2, max: 5 })
    .withMessage('Short code must be 2–5 characters'),
  body('description').optional().isLength({ max: 500 }).withMessage('Description too long'),
  body('city').optional().isLength({ max: 60 }).withMessage('City name too long'),
];

export const updateTeamValidator = [
  body('name').optional().trim().isLength({ min: 2, max: 60 }).withMessage('Team name must be 2–60 characters'),
  body('shortCode')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ min: 2, max: 5 })
    .withMessage('Short code must be 2–5 characters'),
  body('description').optional().isLength({ max: 500 }).withMessage('Description too long'),
  body('city').optional().isLength({ max: 60 }).withMessage('City name too long'),
];

export const invitePlayerValidator = [
  body('email').trim().isEmail().normalizeEmail().withMessage('Valid player email is required'),
];

export const updateMemberValidator = [
  body('teamRole')
    .optional()
    .isIn(['manager', 'captain', 'vice_captain', 'player'])
    .withMessage('Invalid team role'),
  body('position')
    .optional({ values: 'falsy' })
    .isIn(PLAYER_POSITIONS)
    .withMessage('Invalid position'),
  body('jerseyNumber')
    .optional({ values: 'falsy' })
    .isInt({ min: 1, max: 99 })
    .withMessage('Jersey number must be 1–99'),
];
