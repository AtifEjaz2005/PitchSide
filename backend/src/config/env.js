import 'dotenv/config';

const env = {
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  mongoUri: process.env.MONGO_URI,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
};

if (!env.mongoUri) {
  console.error('FATAL ERROR: MONGO_URI is not defined in backend/.env');
  process.exit(1);
}

if (!env.jwtSecret) {
  console.error('FATAL ERROR: JWT_SECRET is not defined in backend/.env');
  process.exit(1);
}

export default env;
