import api from './api';

export const discoverPlayersRequest = async (params = {}) => {
  const { data } = await api.get('/sponsorships/discover/players', { params });
  return data;
};

export const discoverTeamsRequest = async (params = {}) => {
  const { data } = await api.get('/sponsorships/discover/teams', { params });
  return data;
};

export const getMySponsorshipsRequest = async () => {
  const { data } = await api.get('/sponsorships/my');
  return data;
};

export const sendSponsorshipOfferRequest = async (payload) => {
  const { data } = await api.post('/sponsorships', payload);
  return data;
};

export const respondSponsorshipOfferRequest = async (id, decision) => {
  const { data } = await api.patch(`/sponsorships/${id}/respond`, { decision });
  return data;
};
