import api from './api';

export const getAdminOverviewRequest = async () => {
  const { data } = await api.get('/admin/overview');
  return data;
};

export const getAdminUsersRequest = async (search = '') => {
  const { data } = await api.get('/admin/users', { params: { search } });
  return data;
};

export const updateUserStatusRequest = async (userId, payload) => {
  const { data } = await api.patch(`/admin/users/${userId}/status`, payload);
  return data;
};

export const getAdminEntitiesRequest = async () => {
  const { data } = await api.get('/admin/entities');
  return data;
};

export const toggleTeamStatusRequest = async (teamId, isActive) => {
  const { data } = await api.patch(`/admin/teams/${teamId}/status`, { isActive });
  return data;
};

export const toggleTournamentStatusRequest = async (tournamentId, isActive) => {
  const { data } = await api.patch(`/admin/tournaments/${tournamentId}/status`, { isActive });
  return data;
};

export const updateCommentVisibilityRequest = async (commentId, isHidden) => {
  const { data } = await api.patch(`/admin/comments/${commentId}/visibility`, { isHidden });
  return data;
};

export const resolveReportRequest = async (reportId, payload) => {
  const { data } = await api.patch(`/admin/reports/${reportId}`, payload);
  return data;
};
