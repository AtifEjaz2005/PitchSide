import Notification from '../models/Notification.js';
import Report from '../models/Report.js';

export const createNotification = async ({ recipientId, type = 'system', title, message, link = '' }) => {
  if (!recipientId) return null;
  return Notification.create({ recipientId, type, title, message, link });
};

export const notifyUsers = async (recipientIds, payload) => {
  const uniqueIds = [...new Set(recipientIds.filter(Boolean).map((id) => id.toString()))];
  if (uniqueIds.length === 0) return [];
  const docs = uniqueIds.map((recipientId) => ({
    recipientId,
    type: payload.type || 'system',
    title: payload.title,
    message: payload.message,
    link: payload.link || '',
  }));
  return Notification.insertMany(docs);
};

export const getUserNotifications = async (userId) => {
  const [notifications, unreadCount] = await Promise.all([
    Notification.find({ recipientId: userId }).sort({ createdAt: -1 }).limit(50),
    Notification.countDocuments({ recipientId: userId, isRead: false }),
  ]);
  return { notifications, unreadCount };
};

export const markNotificationRead = async (notificationId, userId) => {
  const doc = await Notification.findOneAndUpdate(
    { _id: notificationId, recipientId: userId },
    { isRead: true },
    { new: true }
  );
  if (!doc) {
    const err = new Error('Notification not found.');
    err.statusCode = 404;
    throw err;
  }
  return doc;
};

export const markAllNotificationsRead = async (userId) => {
  await Notification.updateMany({ recipientId: userId, isRead: false }, { isRead: true });
};

export const submitFeedbackRecord = async (userId, { reason, description }) => {
  return Report.create({
    reporterId: userId,
    targetType: 'feedback',
    reason,
    description: description || '',
  });
};
