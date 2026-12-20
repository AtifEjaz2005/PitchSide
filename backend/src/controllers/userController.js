import { sendSuccess } from '../utils/apiResponse.js';
import {
  getMyPendingInvitations,
  getUserPublicProfile,
  listPlayers,
  updateMyAvatar,
  updateMyProfile,
} from '../services/userService.js';

export const updateProfile = async (req, res, next) => {
  try {
    const user = await updateMyProfile(req.user._id, req.body);
    return sendSuccess(res, 200, 'Profile updated successfully.', { user });
  } catch (error) {
    next(error);
  }
};

export const uploadAvatar = async (req, res, next) => {
  try {
    if (!req.file) {
      const err = new Error('Please choose an image file to upload.');
      err.statusCode = 400;
      throw err;
    }
    const avatarUrl = `/uploads/${req.file.filename}`;
    const user = await updateMyAvatar(req.user._id, avatarUrl);
    return sendSuccess(res, 200, 'Profile picture uploaded.', { user });
  } catch (error) {
    next(error);
  }
};

export const getPlayers = async (req, res, next) => {
  try {
    const players = await listPlayers(req.query);
    return sendSuccess(res, 200, 'Players retrieved.', { players });
  } catch (error) {
    next(error);
  }
};

export const getUserById = async (req, res, next) => {
  try {
    const profile = await getUserPublicProfile(req.params.id);
    return sendSuccess(res, 200, 'Profile retrieved.', profile);
  } catch (error) {
    next(error);
  }
};

export const getMyInvitations = async (req, res, next) => {
  try {
    const invitations = await getMyPendingInvitations(req.user._id);
    return sendSuccess(res, 200, 'Pending invitations retrieved.', { invitations });
  } catch (error) {
    next(error);
  }
};
