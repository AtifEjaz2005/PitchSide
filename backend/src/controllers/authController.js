import env from '../config/env.js';
import { sendSuccess } from '../utils/apiResponse.js';
import {
  registerUser,
  loginUser,
  changeUserPassword,
  createPasswordResetToken,
  resetUserPassword,
} from '../services/authService.js';

export const register = async (req, res, next) => {
  try {
    const result = await registerUser(req.body);
    return sendSuccess(res, 201, 'Account registered successfully.', result);
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const result = await loginUser(req.body);
    return sendSuccess(res, 200, 'Logged in successfully.', result);
  } catch (error) {
    next(error);
  }
};

export const logout = async (req, res) => {
  return sendSuccess(res, 200, 'Logged out successfully.');
};

export const getMe = async (req, res) => {
  return sendSuccess(res, 200, 'Authenticated user retrieved.', {
    user: req.user.toSafeObject(),
  });
};

export const changePassword = async (req, res, next) => {
  try {
    await changeUserPassword(req.user._id, req.body);
    return sendSuccess(res, 200, 'Password updated successfully.');
  } catch (error) {
    next(error);
  }
};

export const forgotPassword = async (req, res, next) => {
  try {
    const rawToken = await createPasswordResetToken(req.body.email);
    const data =
      env.nodeEnv === 'development' && rawToken ? { devResetToken: rawToken } : null;
    return sendSuccess(
      res,
      200,
      'If an account exists for that email, a reset token has been generated.',
      data
    );
  } catch (error) {
    next(error);
  }
};

export const resetPassword = async (req, res, next) => {
  try {
    await resetUserPassword(req.body);
    return sendSuccess(res, 200, 'Password has been reset. You can now log in.');
  } catch (error) {
    next(error);
  }
};
