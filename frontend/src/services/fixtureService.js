import api from './api';

export const listFixturesRequest = async (params = {}) => {
  const { data } = await api.get('/fixtures', { params });
  return data;
};

export const createFixtureRequest = async (payload) => {
  const { data } = await api.post('/fixtures', payload);
  return data;
};

export const updateFixtureRequest = async (id, payload) => {
  const { data } = await api.put(`/fixtures/${id}`, payload);
  return data;
};

export const cancelFixtureRequest = async (id) => {
  const { data } = await api.patch(`/fixtures/${id}/cancel`);
  return data;
};

export const generateFixturesRequest = async (tournamentId, payload) => {
  const { data } = await api.post(`/fixtures/generate/${tournamentId}`, payload);
  return data;
};
