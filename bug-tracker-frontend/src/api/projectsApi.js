import axiosInstance from "./axiosInstance";

export const getProjectsApi = (params) =>
  axiosInstance.get("/Projects", { params });

export const getProjectByIdApi = (id) =>
  axiosInstance.get(`/Projects/${id}`);

export const createProjectApi = (data) =>
  axiosInstance.post("/Projects", data);

export const updateProjectApi = (id, data) =>
  axiosInstance.put(`/Projects/${id}`, data);

export const deleteProjectApi = (id) =>
  axiosInstance.delete(`/Projects/${id}`);

export const addProjectMemberApi = (id, data) =>
  axiosInstance.post(`/Projects/${id}/members`, data);

export const getProjectMembersApi = (id) =>
  axiosInstance.get(`/Projects/${id}/members`);

export const removeProjectMemberApi = (projectId, userId) =>
  axiosInstance.delete(`/Projects/${projectId}/members/${userId}`);