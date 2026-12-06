import authApi from "./axios";
import type {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
} from "../../features/auth/types/auth";

export async function registerUser(request: RegisterRequest) {
  const response = await authApi.post("/auth/register", request);
  return response.data;
}

export async function loginUser(request: LoginRequest): Promise<LoginResponse> {
  const response = await authApi.post("/auth/login", request);
  return response.data;
}

export const refreshToken = async () => {
  const response = await authApi.post("/auth/refresh");
  return response.data;
};

export const logoutUser = async () => {
  const response = await authApi.post("/auth/logout");
  return response.data;
};

export const getSession = async () => {
  const response = await authApi.get("/auth/session");
  return response.data;
};
