import api from './api';

export const listVenuesRequest = async (params = {}) => {
  const { data } = await api.get('/venues', { params });
  return data;
};

export const createVenueRequest = async (payload) => {
  const { data } = await api.post('/venues', payload);
  return data;
};

export const updateVenueRequest = async (id, payload) => {
  const { data } = await api.put(`/venues/${id}`, payload);
  return data;
};
