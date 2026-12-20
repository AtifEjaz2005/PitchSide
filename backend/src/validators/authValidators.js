import { body } from 'express-validator';
import { PLAYER_POSITIONS, PUBLIC_REGISTER_ROLES } from '../constants/roles.js';

export const registerValidator = [
  body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Name must be 2–80 characters'),
  body('email').trim().isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
  body('roles')
    .optional()
    .isArray({ min: 1 })
    .withMessage('Select at least one role')
    .custom((roles) => roles.every((r) => PUBLIC_REGISTER_ROLES.includes(r)))
    .withMessage('Invalid role selected'),
  body('position')
    .optional({ values: 'falsy' })
    .isIn(PLAYER_POSITIONS)
    .withMessage('Invalid player position'),
];

export const loginValidator = [
  body('email').trim().isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required'),
];

export const changePasswordValidator = [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  body('newPassword')
    .isLength({ min: 6 })
    .withMessage('New password must be at least 6 characters long'),
];

export const forgotPasswordValidator = [
  body('email').trim().isEmail().normalizeEmail().withMessage('Valid email is required'),
];

export const resetPasswordValidator = [
  body('token').trim().notEmpty().withMessage('Reset token is required'),
  body('newPassword')
    .isLength({ min: 6 })
    .withMessage('New password must be at least 6 characters long'),
];
