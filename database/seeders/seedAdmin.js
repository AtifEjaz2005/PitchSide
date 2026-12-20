import connectDB, { mongoose } from '../../backend/src/config/db.js';
import User from '../../backend/src/models/User.js';
import { ROLES } from '../../backend/src/constants/roles.js';

const run = async () => {
  await connectDB();
  const email = 'admin@demo.pitchside.com';
  let admin = await User.findOne({ email });
  if (!admin) {
    admin = await User.create({
      name: 'PitchSide Admin',
      email,
      passwordHash: 'Admin1234',
      roles: [ROLES.ADMIN],
      profile: { city: 'Wah Cantt', bio: 'Platform Administrator' },
    });
    console.log('Admin account created -> Email: admin@demo.pitchside.com | Pass: Admin1234');
  } else {
    console.log('Admin account already exists: admin@demo.pitchside.com');
  }
  await mongoose.disconnect();
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
