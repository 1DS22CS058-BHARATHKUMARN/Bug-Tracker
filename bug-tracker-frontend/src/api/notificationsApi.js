import axiosInstance from "./axiosInstance";

export const getNotificationsApi = () =>
  axiosInstance.get("/Notifications");

export const getUnreadCountApi = () =>
  axiosInstance.get("/Notifications/unread-count");

export const markAsReadApi = (id) =>
  axiosInstance.patch(`/Notifications/${id}/read`);

export const markAllAsReadApi = () =>
  axiosInstance.patch("/Notifications/read-all");