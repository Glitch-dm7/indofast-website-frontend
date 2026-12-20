import axios from "axios";

const axiosInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL,
  timeout: 15_000,
  headers: {
    Accept: "application/json",
  },
});

// Check at request time so an unconfigured API does not break static builds.
// Never silently send backend requests to the website's own origin.
axiosInstance.interceptors.request.use((config) => {
  if (!config.baseURL?.trim()) {
    throw new Error("Set NEXT_PUBLIC_API_BASE_URL before making API requests.");
  }

  return config;
});

export default axiosInstance;
