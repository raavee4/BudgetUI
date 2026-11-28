import api from "./axios";
import type {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
} from "../../features/auth/types/auth";

export async function registerUser(request: RegisterRequest) {
  const response = await api.post("/auth/register", request);
  return response.data;
}

export async function loginUser(request: LoginRequest): Promise<LoginResponse> {
  const response = await api.post("/auth/login", request);
  return response.data;
}
