import { body } from 'express-validator';
import { PLAYER_POSITIONS } from '../constants/roles.js';

export const saveLineupValidator = [
  body('teamSide').isIn(['teamA', 'teamB']).withMessage('teamSide must be teamA or teamB'),
  body('players')
    .isArray({ min: 1, max: 11 })
    .withMessage('Lineup must contain between 1 and 11 players'),
  body('players.*.playerId').isMongoId().withMessage('Each lineup entry needs a valid playerId'),
  body('players.*.position')
    .optional({ values: 'falsy' })
    .isIn(PLAYER_POSITIONS)
    .withMessage('Invalid player position in lineup'),
  body('players.*.jerseyNumber')
    .optional({ values: 'falsy' })
    .isInt({ min: 1, max: 99 })
    .withMessage('Jersey number must be 1–99'),
];

export const submitMatchReportValidator = [
  body('scoreTeamA').isInt({ min: 0, max: 50 }).withMessage('Team A score must be 0–50'),
  body('scoreTeamB').isInt({ min: 0, max: 50 }).withMessage('Team B score must be 0–50'),
  body('events').optional().isArray().withMessage('Events must be an array'),
  body('events.*.type')
    .isIn(['goal', 'yellow_card', 'red_card', 'substitution'])
    .withMessage('Invalid match event type'),
  body('events.*.minute').isInt({ min: 1, max: 130 }).withMessage('Minute must be 1–130'),
  body('events.*.teamId').isMongoId().withMessage('Event requires valid teamId'),
  body('events.*.playerId').isMongoId().withMessage('Event requires valid playerId'),
  body('events.*.assistBy').optional({ values: 'falsy' }).isMongoId().withMessage('Invalid assistBy ID'),
  body('events.*.substitutedFor')
    .optional({ values: 'falsy' })
    .isMongoId()
    .withMessage('Invalid substitutedFor ID'),
  body('reportNotes').optional().isLength({ max: 600 }).withMessage('Notes cannot exceed 600 chars'),
];
