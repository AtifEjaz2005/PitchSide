import api from './api';

export const listTournamentsRequest = async (params = {}) => {
  const { data } = await api.get('/tournaments', { params });
  return data;
};

export const getTournamentByIdRequest = async (id) => {
  const { data } = await api.get(`/tournaments/${id}`);
  return data;
};

export const createTournamentRequest = async (payload) => {
  const { data } = await api.post('/tournaments', payload);
  return data;
};

export const updateTournamentRequest = async (id, payload) => {
  const { data } = await api.put(`/tournaments/${id}`, payload);
  return data;
};

export const registerTeamInTournamentRequest = async (tournamentId, teamId) => {
  const { data } = await api.post(`/tournaments/${tournamentId}/register-team`, { teamId });
  return data;
};

export const withdrawTeamFromTournamentRequest = async (tournamentId, teamId) => {
  const { data } = await api.delete(`/tournaments/${tournamentId}/teams/${teamId}`);
  return data;
};
