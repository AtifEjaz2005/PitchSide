import crypto from 'node:crypto';
import User from '../models/User.js';
import { ROLES } from '../constants/roles.js';
import { generateToken } from '../utils/jwt.js';

const createError = (message, statusCode) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
};

export const registerUser = async ({ name, email, password, roles, position }) => {
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw createError('An account with this email already exists.', 409);
  }

  const assignedRoles = roles?.length ? roles : [ROLES.PLAYER];
  const user = await User.create({
    name,
    email,
    passwordHash: password,
    roles: assignedRoles,
    profile: { position: position || '' },
    lastLoginAt: new Date(),
  });

  const token = generateToken(user._id);
  return { token, user: user.toSafeObject() };
};

export const loginUser = async ({ email, password }) => {
  const user = await User.findOne({ email }).select('+passwordHash');
  if (!user) {
    throw createError('Invalid email or password.', 401);
  }

  if (user.isSuspended) {
    throw createError('Your account is suspended. Please contact an administrator.', 403);
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw createError('Invalid email or password.', 401);
  }

  user.lastLoginAt = new Date();
  await user.save();

  const token = generateToken(user._id);
  return { token, user: user.toSafeObject() };
};

export const changeUserPassword = async (userId, { currentPassword, newPassword }) => {
  const user = await User.findById(userId).select('+passwordHash');
  if (!user) {
    throw createError('User not found.', 404);
  }

  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    throw createError('Current password is incorrect.', 400);
  }

  user.passwordHash = newPassword;
  await user.save();
};

export const createPasswordResetToken = async (email) => {
  const user = await User.findOne({ email });
  if (!user) {
    return null; // Avoid leaking whether email exists
  }

  const rawToken = crypto.randomBytes(20).toString('hex');
  user.resetPasswordToken = crypto.createHash('sha256').update(rawToken).digest('hex');
  user.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000);
  await user.save();

  return rawToken;
};

export const resetUserPassword = async ({ token, newPassword }) => {
  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpires: { $gt: new Date() },
  }).select('+passwordHash +resetPasswordToken +resetPasswordExpires');

  if (!user) {
    throw createError('Password reset token is invalid or has expired.', 400);
  }

  user.passwordHash = newPassword;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();
};
