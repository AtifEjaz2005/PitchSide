import connectDB, { mongoose } from '../../backend/src/config/db.js';
import User from '../../backend/src/models/User.js';
import Team from '../../backend/src/models/Team.js';
import Match from '../../backend/src/models/Match.js';

const summarizeExplain = (exp) => {
  const stats = exp.executionStats;
  const stage = exp.queryPlanner?.winningPlan?.stage || 'AGGREGATION';
  return {
    stage,
    executionTimeMs: stats?.executionTimeMillis,
    docsExamined: stats?.totalDocsExamined,
    keysExamined: stats?.totalKeysExamined,
    returned: stats?.nReturned,
  };
};

const run = async () => {
  await connectDB();

  const sampleUser = await User.findOne({ roles: 'player' });
  const sampleTeam = await Team.findOne();
  const sampleMatch = await Match.findOne();

  if (!sampleUser || !sampleTeam || !sampleMatch) {
    console.log('Seed or create at least 1 player, team, and match before running benchmarks.');
    await mongoose.disconnect();
    return;
  }

  console.log('=== PITCHSIDE REAL QUERY PERFORMANCE COMPARISON (explain executionStats) ===');

  const q1NoIdx = await User.find({ email: sampleUser.email }).hint({ $natural: 1 }).explain('executionStats');
  const q1WithIdx = await User.find({ email: sampleUser.email }).explain('executionStats');
  console.log('\n1. Find User by Email:');
  console.log('  Without Index:', summarizeExplain(q1NoIdx));
  console.log('  With Index:   ', summarizeExplain(q1WithIdx));

  const q2NoIdx = await Team.find({ 'roster.playerId': sampleUser._id }).hint({ $natural: 1 }).explain('executionStats');
  const q2WithIdx = await Team.find({ 'roster.playerId': sampleUser._id }).explain('executionStats');
  console.log('\n2. Find Teams by Player Roster (Multikey Index):');
  console.log('  Without Index:', summarizeExplain(q2NoIdx));
  console.log('  With Index:   ', summarizeExplain(q2WithIdx));

  const q3NoIdx = await Match.find({
    tournamentId: sampleMatch.tournamentId,
    status: sampleMatch.status,
  })
    .sort({ scheduledAt: 1 })
    .hint({ $natural: 1 })
    .explain('executionStats');
  const q3WithIdx = await Match.find({
    tournamentId: sampleMatch.tournamentId,
    status: sampleMatch.status,
  })
    .sort({ scheduledAt: 1 })
    .explain('executionStats');
  console.log('\n3. Tournament Fixtures Query (Compound ESR Index):');
  console.log('  Without Index:', summarizeExplain(q3NoIdx));
  console.log('  With Index:   ', summarizeExplain(q3WithIdx));

  const q4NoIdx = await Match.find({
    venueId: sampleMatch.venueId,
    scheduledAt: { $lte: sampleMatch.endsAt },
  })
    .hint({ $natural: 1 })
    .explain('executionStats');
  const q4WithIdx = await Match.find({
    venueId: sampleMatch.venueId,
    scheduledAt: { $lte: sampleMatch.endsAt },
  }).explain('executionStats');
  console.log('\n4. Venue Conflict Lookup:');
  console.log('  Without Index:', summarizeExplain(q4NoIdx));
  console.log('  With Index:   ', summarizeExplain(q4WithIdx));

  await mongoose.disconnect();
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
