import api from './api';

export const getMyNotificationsRequest = async () => {
  const { data } = await api.get('/notifications/my');
  return data;
};

export const markNotificationReadRequest = async (id) => {
  const { data } = await api.patch(`/notifications/${id}/read`);
  return data;
};

export const markAllNotificationsReadRequest = async () => {
  const { data } = await api.patch('/notifications/read-all');
  return data;
};

export const submitFeedbackRequest = async (payload) => {
  const { data } = await api.post('/notifications/feedback', payload);
  return data;
};
