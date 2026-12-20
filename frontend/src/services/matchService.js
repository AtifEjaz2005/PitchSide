import api from './api';

export const getMatchByIdRequest = async (id) => {
  const { data } = await api.get(`/matches/${id}`);
  return data;
};

export const getAssignedMatchesRequest = async () => {
  const { data } = await api.get('/matches/assigned');
  return data;
};

export const saveLineupRequest = async (matchId, payload) => {
  const { data } = await api.put(`/matches/${matchId}/lineup`, payload);
  return data;
};

export const submitMatchReportRequest = async (matchId, payload) => {
  const { data } = await api.put(`/matches/${matchId}/report`, payload);
  return data;
};
