/**
 * Pipeline 6: Tournament Overview Statistics
 * Input Collection: matches
 * Output: Match status counts, total goals, total cards, and average goals/match
 */
export const buildTournamentStatsPipeline = (tournamentObjectId = null) => {
  const matchFilter = tournamentObjectId ? { tournamentId: tournamentObjectId } : {};

  return [
    { $match: matchFilter },
    {
      $facet: {
        matchCounts: [
          {
            $group: {
              _id: '$status',
              count: { $sum: 1 },
            },
          },
        ],
        completedMetrics: [
          { $match: { status: 'completed' } },
          {
            $project: {
              totalMatchGoals: { $add: ['$score.teamA', '$score.teamB'] },
              yellows: {
                $size: {
                  $filter: { input: '$events', as: 'e', cond: { $eq: ['$$e.type', 'yellow_card'] } },
                },
              },
              reds: {
                $size: {
                  $filter: { input: '$events', as: 'e', cond: { $eq: ['$$e.type', 'red_card'] } },
                },
              },
            },
          },
          {
            $group: {
              _id: null,
              completedMatches: { $sum: 1 },
              totalGoals: { $sum: '$totalMatchGoals' },
              totalYellowCards: { $sum: '$yellows' },
              totalRedCards: { $sum: '$reds' },
              avgGoalsPerMatch: { $avg: '$totalMatchGoals' },
            },
          },
        ],
      },
    },
  ];
};
