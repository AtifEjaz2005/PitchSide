/**
 * Pipeline 7: Single Match Event Breakdown
 * Input Collection: matches
 * Output: Event counts grouped by teamId and event type
 */
export const buildMatchStatsPipeline = (matchObjectId) => [
  { $match: { _id: matchObjectId } },
  { $unwind: { path: '$events', preserveNullAndEmptyArrays: false } },
  {
    $group: {
      _id: { teamId: '$events.teamId', type: '$events.type' },
      count: { $sum: 1 },
    },
  },
  {
    $group: {
      _id: '$_id.teamId',
      breakdown: {
        $push: { type: '$_id.type', count: '$count' },
      },
    },
  },
];
