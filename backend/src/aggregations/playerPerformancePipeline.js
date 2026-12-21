/**
 * Pipeline 4: Single Player Performance Analytics
 * Input Collection: matches
 * Output: Aggregated goals, assists, cards, appearances, and match breakdown
 */
export const buildPlayerPerformancePipeline = (playerObjectId) => [
  {
    $match: {
      status: 'completed',
      $or: [
        { 'lineups.teamA.playerId': playerObjectId },
        { 'lineups.teamB.playerId': playerObjectId },
        { 'events.playerId': playerObjectId },
        { 'events.assistBy': playerObjectId },
      ],
    },
  },
  {
    $project: {
      round: 1,
      scheduledAt: 1,
      score: 1,
      goalsInMatch: {
        $size: {
          $filter: {
            input: '$events',
            as: 'e',
            cond: { $and: [{ $eq: ['$$e.type', 'goal'] }, { $eq: ['$$e.playerId', playerObjectId] }] },
          },
        },
      },
      assistsInMatch: {
        $size: {
          $filter: {
            input: '$events',
            as: 'e',
            cond: { $and: [{ $eq: ['$$e.type', 'goal'] }, { $eq: ['$$e.assistBy', playerObjectId] }] },
          },
        },
      },
      yellowsInMatch: {
        $size: {
          $filter: {
            input: '$events',
            as: 'e',
            cond: {
              $and: [{ $eq: ['$$e.type', 'yellow_card'] }, { $eq: ['$$e.playerId', playerObjectId] }],
            },
          },
        },
      },
      redsInMatch: {
        $size: {
          $filter: {
            input: '$events',
            as: 'e',
            cond: {
              $and: [{ $eq: ['$$e.type', 'red_card'] }, { $eq: ['$$e.playerId', playerObjectId] }],
            },
          },
        },
      },
    },
  },
  {
    $facet: {
      totals: [
        {
          $group: {
            _id: null,
            matchesPlayed: { $sum: 1 },
            goals: { $sum: '$goalsInMatch' },
            assists: { $sum: '$assistsInMatch' },
            yellowCards: { $sum: '$yellowsInMatch' },
            redCards: { $sum: '$redsInMatch' },
          },
        },
      ],
      recentMatches: [{ $sort: { scheduledAt: -1 } }, { $limit: 10 }],
    },
  },
];
