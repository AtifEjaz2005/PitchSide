import env from '../config/env.js';
import { sendError } from '../utils/apiResponse.js';

export const notFoundHandler = (req, res, next) => {
  const error = new Error(`Route not found: ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
};

export const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  if (env.nodeEnv === 'development') {
    console.error('Error:', err);
  }

  return sendError(
    res,
    statusCode,
    message,
    env.nodeEnv === 'development' ? { stack: err.stack } : null
  );
};
