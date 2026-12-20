import connectDB, { mongoose } from '../../backend/src/config/db.js';
import User from '../../backend/src/models/User.js';
import Team from '../../backend/src/models/Team.js';
import Tournament from '../../backend/src/models/Tournament.js';
import Venue from '../../backend/src/models/Venue.js';
import Match from '../../backend/src/models/Match.js';
import ActivityLogBucket from '../../backend/src/models/ActivityLogBucket.js';

const run = async () => {
  await connectDB();
  const models = [User, Team, Tournament, Venue, Match, ActivityLogBucket];

  // Ensure text index for player name & bio search
  await User.collection.createIndex(
    { name: 'text', 'profile.bio': 'text' },
    { name: 'user_text_search' }
  );

  for (const model of models) {
    await model.syncIndexes();
    const indexes = await model.collection.indexes();
    console.log(`\n[${model.collection.collectionName}] (${indexes.length} indexes):`);
    indexes.forEach((idx) => console.log(`  - ${idx.name}: ${JSON.stringify(idx.key)}`));
  }

  await mongoose.disconnect();
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
