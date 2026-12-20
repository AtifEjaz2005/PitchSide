/**
 * Pipeline 1: League Standings
 * Input Collection: matches (filtered to status = 'completed')
 * Output: Standings rows sorted by points DESC, goalDifference DESC, goalsFor DESC
 */
export const buildLeagueStandingsPipeline = (tournamentObjectId = null) => {
  const matchStage = { status: 'completed' };
  if (tournamentObjectId) {
    matchStage.tournamentId = tournamentObjectId;
  }

  return [
    { $match: matchStage },
    {
      $project: {
        teams: [
          {
            teamId: '$teamA',
            gf: '$score.teamA',
            ga: '$score.teamB',
            win: { $cond: [{ $gt: ['$score.teamA', '$score.teamB'] }, 1, 0] },
            draw: { $cond: [{ $eq: ['$score.teamA', '$score.teamB'] }, 1, 0] },
            loss: { $cond: [{ $lt: ['$score.teamA', '$score.teamB'] }, 1, 0] },
          },
          {
            teamId: '$teamB',
            gf: '$score.teamB',
            ga: '$score.teamA',
            win: { $cond: [{ $gt: ['$score.teamB', '$score.teamA'] }, 1, 0] },
            draw: { $cond: [{ $eq: ['$score.teamB', '$score.teamA'] }, 1, 0] },
            loss: { $cond: [{ $lt: ['$score.teamB', '$score.teamA'] }, 1, 0] },
          },
        ],
      },
    },
    { $unwind: '$teams' },
    {
      $group: {
        _id: '$teams.teamId',
        matchesPlayed: { $sum: 1 },
        wins: { $sum: '$teams.win' },
        draws: { $sum: '$teams.draw' },
        losses: { $sum: '$teams.loss' },
        goalsFor: { $sum: '$teams.gf' },
        goalsAgainst: { $sum: '$teams.ga' },
      },
    },
    {
      $addFields: {
        goalDifference: { $subtract: ['$goalsFor', '$goalsAgainst'] },
        points: { $add: [{ $multiply: ['$wins', 3] }, '$draws'] },
      },
    },
    { $sort: { points: -1, goalDifference: -1, goalsFor: -1 } },
    {
      $lookup: {
        from: 'teams',
        localField: '_id',
        foreignField: '_id',
        as: 'team',
      },
    },
    { $unwind: '$team' },
    {
      $project: {
        _id: 0,
        teamId: '$_id',
        teamName: '$team.name',
        shortCode: '$team.shortCode',
        logoUrl: '$team.logoUrl',
        matchesPlayed: 1,
        wins: 1,
        draws: 1,
        losses: 1,
        goalsFor: 1,
        goalsAgainst: 1,
        goalDifference: 1,
        points: 1,
      },
    },
  ];
};
