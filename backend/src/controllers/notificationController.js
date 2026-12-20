import { sendSuccess } from '../utils/apiResponse.js';
import {
  getUserNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  submitFeedbackRecord,
} from '../services/notificationService.js';

export const getMyNotifications = async (req, res, next) => {
  try {
    const result = await getUserNotifications(req.user._id);
    return sendSuccess(res, 200, 'Notifications retrieved.', result);
  } catch (error) {
    next(error);
  }
};

export const readOneNotification = async (req, res, next) => {
  try {
    const notification = await markNotificationRead(req.params.id, req.user._id);
    return sendSuccess(res, 200, 'Notification marked as read.', { notification });
  } catch (error) {
    next(error);
  }
};

export const readAllNotifications = async (req, res, next) => {
  try {
    await markAllNotificationsRead(req.user._id);
    return sendSuccess(res, 200, 'All notifications marked as read.');
  } catch (error) {
    next(error);
  }
};

export const submitFeedback = async (req, res, next) => {
  try {
    const { subject, details } = req.body;
    if (!subject || subject.trim().length < 3) {
      const err = new Error('Feedback subject must be at least 3 characters.');
      err.statusCode = 400;
      throw err;
    }
    const feedback = await submitFeedbackRecord(req.user._id, {
      reason: subject.trim(),
      description: details || '',
    });
    return sendSuccess(res, 201, 'Thank you! Your feedback has been submitted.', { feedback });
  } catch (error) {
    next(error);
  }
};
