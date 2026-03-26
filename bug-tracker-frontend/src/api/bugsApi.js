import axiosInstance from "./axiosInstance";

export const getBugsApi = (params) =>
  axiosInstance.get("/Bugs", { params });

export const getBugByIdApi = (id) =>
  axiosInstance.get(`/Bugs/${id}`);

export const createBugApi = (data) =>
  axiosInstance.post("/Bugs", data);

export const updateBugApi = (id, data) =>
  axiosInstance.put(`/Bugs/${id}`, data);

export const deleteBugApi = (id) =>
  axiosInstance.delete(`/Bugs/${id}`);

export const updateBugStatusApi = (id, newStatus) =>
  axiosInstance.patch(`/Bugs/${id}/status`, { newStatus });

export const assignBugApi = (id, userId) =>
  axiosInstance.patch(`/Bugs/${id}/assign`, { assignedToId: userId });

export const getBugHistoryApi = (id) =>
  axiosInstance.get(`/Bugs/${id}/history`);