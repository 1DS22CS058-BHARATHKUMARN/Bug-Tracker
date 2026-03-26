import axiosInstance from "./axiosInstance";

export const getTagsApi = () =>
  axiosInstance.get("/Tags");

export const createTagApi = (data) =>
  axiosInstance.post("/Tags", data);

export const assignTagApi = (bugId, data) =>
  axiosInstance.post(`/Tags/${bugId}/assign`, data);

export const removeTagApi = (bugId, tagId) =>
  axiosInstance.delete(`/Tags/${bugId}/tags/${tagId}`);