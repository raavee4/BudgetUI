import axios from "axios";
import { store } from "../store/store";
import type { InternalAxiosRequestConfig } from "axios";
import { refreshToken } from "./authApi";
import {
  logout,
  selectIsAuthenticated,
  setCredentials,
} from "../slice/authSlice";
import type { LoginResponse } from "../../features/auth/types/auth";
import { showUnexpectedError } from "../slice/errorSlice";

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
    const isAuthenticated = selectIsAuthenticated(store.getState());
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

export function isUnexpectedApiError(error: unknown): boolean {
  if (axios.isCancel(error)) {
    return false;
  }

  return (
    !axios.isAxiosError(error) ||
    !error.response ||
    error.response.status >= 500
  );
}

const reportUnexpectedError = (error: unknown) => {
  if (isUnexpectedApiError(error)) {
    store.dispatch(showUnexpectedError());
  }

  return Promise.reject(error);
};

authApi.interceptors.response.use(undefined, reportUnexpectedError);
api.interceptors.response.use(undefined, reportUnexpectedError);
export default api;
export { authApi };
