/**
 * Pipeline 5: Team Performance Analytics
 * Input Collection: matches (completed)
 * Output: Team totals, clean sheets, and home/away goal averages
 */
export const buildTeamPerformancePipeline = (teamObjectId) => [
  {
    $match: {
      status: 'completed',
      $or: [{ teamA: teamObjectId }, { teamB: teamObjectId }],
    },
  },
  {
    $project: {
      scheduledAt: 1,
      isHome: { $eq: ['$teamA', teamObjectId] },
      gf: { $cond: [{ $eq: ['$teamA', teamObjectId] }, '$score.teamA', '$score.teamB'] },
      ga: { $cond: [{ $eq: ['$teamA', teamObjectId] }, '$score.teamB', '$score.teamA'] },
    },
  },
  {
    $addFields: {
      win: { $cond: [{ $gt: ['$gf', '$ga'] }, 1, 0] },
      draw: { $cond: [{ $eq: ['$gf', '$ga'] }, 1, 0] },
      loss: { $cond: [{ $lt: ['$gf', '$ga'] }, 1, 0] },
      cleanSheet: { $cond: [{ $eq: ['$ga', 0] }, 1, 0] },
    },
  },
  {
    $group: {
      _id: null,
      matchesPlayed: { $sum: 1 },
      wins: { $sum: '$win' },
      draws: { $sum: '$draw' },
      losses: { $sum: '$loss' },
      cleanSheets: { $sum: '$cleanSheet' },
      goalsFor: { $sum: '$gf' },
      goalsAgainst: { $sum: '$ga' },
      avgGoalsScored: { $avg: '$gf' },
      avgGoalsConceded: { $avg: '$ga' },
    },
  },
  {
    $project: {
      _id: 0,
      matchesPlayed: 1,
      wins: 1,
      draws: 1,
      losses: 1,
      cleanSheets: 1,
      goalsFor: 1,
      goalsAgainst: 1,
      points: { $add: [{ $multiply: ['$wins', 3] }, '$draws'] },
      avgGoalsScored: { $round: ['$avgGoalsScored', 2] },
      avgGoalsConceded: { $round: ['$avgGoalsConceded', 2] },
    },
  },
];
