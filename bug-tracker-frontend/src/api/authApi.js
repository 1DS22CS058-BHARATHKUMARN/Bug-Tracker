import axiosInstance from "./axiosInstance";

export const loginApi = (credentials) =>
  axiosInstance.post("/Auth/login", credentials);

export const registerApi = (data) =>
  axiosInstance.post("/Auth/register", data);

export const getMeApi = () =>
  axiosInstance.get("/Auth/me");