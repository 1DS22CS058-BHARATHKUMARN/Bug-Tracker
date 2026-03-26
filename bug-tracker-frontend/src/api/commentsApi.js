import axiosInstance from "./axiosInstance";

export const getCommentsApi = (bugId) =>
  axiosInstance.get(`/Comments/${bugId}`);

export const addCommentApi = (bugId, data) =>
  axiosInstance.post(`/Comments/${bugId}`, data);

export const updateCommentApi = (id, data) =>
  axiosInstance.put(`/Comments/${id}`, data);

export const deleteCommentApi = (id) =>
  axiosInstance.delete(`/Comments/${id}`);