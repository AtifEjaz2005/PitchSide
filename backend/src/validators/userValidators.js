import { body } from 'express-validator';
import { PLAYER_POSITIONS } from '../constants/roles.js';

export const updateProfileValidator = [
  body('name').optional().trim().isLength({ min: 2, max: 80 }).withMessage('Name must be 2–80 characters'),
  body('age')
    .optional({ values: 'falsy' })
    .isInt({ min: 10, max: 70 })
    .withMessage('Age must be between 10 and 70'),
  body('position')
    .optional({ values: 'falsy' })
    .isIn(PLAYER_POSITIONS)
    .withMessage('Invalid player position'),
  body('bio').optional().isLength({ max: 500 }).withMessage('Bio cannot exceed 500 characters'),
  body('phone').optional().isLength({ max: 30 }).withMessage('Phone cannot exceed 30 characters'),
  body('city').optional().isLength({ max: 60 }).withMessage('City cannot exceed 60 characters'),
  body('companyName').optional().isLength({ max: 100 }).withMessage('Company name too long'),
  body('website').optional().isLength({ max: 200 }).withMessage('Website URL too long'),
];
