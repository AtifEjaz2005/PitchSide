import api from './api';

export const listTeamsRequest = async (params = {}) => {
  const { data } = await api.get('/teams', { params });
  return data;
};

export const getMyTeamsRequest = async () => {
  const { data } = await api.get('/teams/my');
  return data;
};

export const getTeamByIdRequest = async (id) => {
  const { data } = await api.get(`/teams/${id}`);
  return data;
};

export const createTeamRequest = async (payload) => {
  const { data } = await api.post('/teams', payload);
  return data;
};

export const updateTeamRequest = async (id, payload) => {
  const { data } = await api.put(`/teams/${id}`, payload);
  return data;
};

export const uploadTeamLogoRequest = async (id, file) => {
  const formData = new FormData();
  formData.append('logo', file);
  const { data } = await api.post(`/teams/${id}/logo`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
};

export const invitePlayerRequest = async (teamId, email) => {
  const { data } = await api.post(`/teams/${teamId}/invite`, { email });
  return data;
};

export const joinTeamRequest = async (teamId) => {
  const { data } = await api.post(`/teams/${teamId}/join-request`);
  return data;
};

export const respondInvitationRequest = async (teamId, invitationId, decision) => {
  const { data } = await api.put(`/teams/${teamId}/invitations/${invitationId}`, { decision });
  return data;
};

export const updateRosterMemberRequest = async (teamId, memberId, payload) => {
  const { data } = await api.put(`/teams/${teamId}/roster/${memberId}`, payload);
  return data;
};

export const removeRosterMemberRequest = async (teamId, memberId) => {
  const { data } = await api.delete(`/teams/${teamId}/roster/${memberId}`);
  return data;
};
