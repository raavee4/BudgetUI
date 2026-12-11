import { authApi } from "./axios";
import type {
  LoginRequest,
  LoginMfaResponse,
  RegisterRequest,
  MfaSetupResponse,
  AuthTokenResponse,
} from "../../features/auth/types/auth";

export async function registerUser(request: RegisterRequest) {
  const response = await authApi.post("/auth/register", request);
  return response.data;
}

export async function loginUser(
  request: LoginRequest,
): Promise<LoginMfaResponse> {
  const response = await authApi.post("/auth/login", request);
  return response.data;
}

// Separate bearer here due to temporary token.
export async function setupMfa(
  enrollmentToken: string,
): Promise<MfaSetupResponse> {
  const response = await authApi.post<MfaSetupResponse>(
    "/auth/mfa/setup",
    null,
    { headers: { Authorization: `Bearer ${enrollmentToken}` } },
  );
  return response.data;
}

// Separate bearer here due to temporary token.
export async function confirmMfa(
  enrollmentToken: string,
  code: string,
): Promise<AuthTokenResponse> {
  const response = await authApi.post<AuthTokenResponse>(
    "/auth/mfa/confirm",
    { code },
    { headers: { Authorization: `Bearer ${enrollmentToken}` } },
  );
  return response.data;
}

export async function verifyMfa(
  challengeToken: string,
  code: string,
): Promise<AuthTokenResponse> {
  const response = await authApi.post<AuthTokenResponse>("/auth/login/mfa", {
    challengeToken,
    code,
  });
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
