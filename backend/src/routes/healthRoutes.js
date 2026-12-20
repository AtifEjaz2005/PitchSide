import { Router } from 'express';
import mongoose from 'mongoose';
import { sendSuccess } from '../utils/apiResponse.js';

const router = Router();

router.get('/', (req, res) => {
  const dbStates = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };

  return sendSuccess(res, 200, 'PitchSide API is running', {
    status: 'ok',
    database: dbStates[mongoose.connection.readyState] || 'unknown',
    dbName: mongoose.connection.name || null,
    timestamp: new Date().toISOString(),
  });
});

export default router;
