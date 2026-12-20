import api from './api';

export const getStandingsRequest = async (tournamentId = '') => {
  const { data } = await api.get('/stats/standings', {
    params: tournamentId ? { tournamentId } : {},
  });
  return data;
};

export const getTopScorersRequest = async (tournamentId = '', limit = 10) => {
  const { data } = await api.get('/stats/top-scorers', {
    params: { ...(tournamentId ? { tournamentId } : {}), limit },
  });
  return data;
};

export const getTopAssistsRequest = async (tournamentId = '', limit = 10) => {
  const { data } = await api.get('/stats/top-assists', {
    params: { ...(tournamentId ? { tournamentId } : {}), limit },
  });
  return data;
};

export const getTournamentStatsRequest = async (tournamentId = '') => {
  const endpoint = tournamentId ? `/stats/tournaments/${tournamentId}` : '/stats/tournaments';
  const { data } = await api.get(endpoint);
  return data;
};
