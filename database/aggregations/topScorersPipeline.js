/**
 * Pipeline 2: Top Scorers Leaderboard
 * Input Collection: matches (completed)
 * Output: Players ranked by total goals scored
 */
export const buildTopScorersPipeline = (tournamentObjectId = null, limit = 10) => {
  const matchStage = { status: 'completed' };
  if (tournamentObjectId) {
    matchStage.tournamentId = tournamentObjectId;
  }

  return [
    { $match: matchStage },
    { $unwind: '$events' },
    { $match: { 'events.type': 'goal' } },
    {
      $group: {
        _id: '$events.playerId',
        goals: { $sum: 1 },
        teamIds: { $addToSet: '$events.teamId' },
      },
    },
    { $sort: { goals: -1 } },
    { $limit: limit },
    {
      $lookup: {
        from: 'users',
        localField: '_id',
        foreignField: '_id',
        as: 'player',
      },
    },
    { $unwind: '$player' },
    {
      $project: {
        _id: 0,
        playerId: '$_id',
        playerName: '$player.name',
        position: '$player.profile.position',
        avatarUrl: '$player.profile.avatarUrl',
        goals: 1,
      },
    },
  ];
};
