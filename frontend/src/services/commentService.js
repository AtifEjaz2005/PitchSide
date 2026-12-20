import api from './api';

export const getMatchCommentsRequest = async (matchId) => {
  const { data } = await api.get(`/comments/match/${matchId}`);
  return data;
};

export const postCommentRequest = async (matchId, payload) => {
  const { data } = await api.post(`/comments/match/${matchId}`, payload);
  return data;
};

export const editCommentRequest = async (commentId, content) => {
  const { data } = await api.put(`/comments/${commentId}`, { content });
  return data;
};

export const deleteCommentRequest = async (commentId) => {
  const { data } = await api.delete(`/comments/${commentId}`);
  return data;
};

export const reportCommentRequest = async (commentId, payload) => {
  const { data } = await api.post(`/comments/${commentId}/report`, payload);
  return data;
};
