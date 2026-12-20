import api from './api';

export const updateProfileRequest = async (payload) => {
  const { data } = await api.put('/users/me/profile', payload);
  return data;
};

export const uploadAvatarRequest = async (file) => {
  const formData = new FormData();
  formData.append('avatar', file);
  const { data } = await api.post('/users/me/avatar', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
};

export const listPlayersRequest = async (params = {}) => {
  const { data } = await api.get('/users', { params });
  return data;
};

export const getUserProfileRequest = async (id) => {
  const { data } = await api.get(`/users/${id}`);
  return data;
};

export const getMyInvitationsRequest = async () => {
  const { data } = await api.get('/users/me/invitations');
  return data;
};
