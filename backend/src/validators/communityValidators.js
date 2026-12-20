import { body } from 'express-validator';

export const commentValidator = [
  body('content').trim().isLength({ min: 1, max: 1000 }).withMessage('Comment must be 1–1000 characters'),
  body('parentCommentId').optional({ values: 'falsy' }).isMongoId().withMessage('Invalid parent comment ID'),
];

export const reportCommentValidator = [
  body('reason').trim().isLength({ min: 3, max: 120 }).withMessage('Reason must be 3–120 characters'),
  body('description').optional().isLength({ max: 800 }).withMessage('Description too long'),
];

export const sponsorshipOfferValidator = [
  body('targetType').isIn(['player', 'team']).withMessage('targetType must be player or team'),
  body('targetId').isMongoId().withMessage('Valid target player or team ID is required'),
  body('title').trim().isLength({ min: 3, max: 100 }).withMessage('Offer title must be 3–100 characters'),
  body('offerAmount').isFloat({ min: 0 }).withMessage('Offer amount must be 0 or greater'),
  body('durationMonths').isInt({ min: 1, max: 60 }).withMessage('Duration must be 1–60 months'),
  body('terms').trim().isLength({ min: 5, max: 1000 }).withMessage('Terms must be 5–1000 characters'),
];
