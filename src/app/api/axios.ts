import axios from "axios";
import { store } from "../store/store";
import type { InternalAxiosRequestConfig } from "axios";
import { refreshToken } from "./authApi";
import { logout, setCredentials } from "../../features/auth/authSlice";
import type { LoginResponse } from "../../features/auth/types/auth";

interface RetryAxiosRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

let refreshPromise: Promise<LoginResponse> | null = null;

const config = {
  baseURL: "https://localhost:64878/api",
  withCredentials: true,
};

const authApi = axios.create(config);

const api = axios.create(config);

api.interceptors.request.use(
  (config) => {
    const token = store.getState().auth.accessToken;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config as RetryAxiosRequestConfig;
    const isAuthenticated = store.getState().auth.isAuthenticated;
    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      isAuthenticated
    ) {
      originalRequest._retry = true;

      try {
        if (!refreshPromise) {
          refreshPromise = refreshToken();
        }

        const result = await refreshPromise;
        store.dispatch(
          setCredentials({
            accessToken: result.accessToken,
            expiresAt: result.expiresAt,
          }),
        );

        return api(originalRequest);
      } catch {
        store.dispatch(logout());
        return Promise.reject(error);
      } finally {
        refreshPromise = null;
      }
    }
    return Promise.reject(error);
  },
);

export default api;
export { authApi };
