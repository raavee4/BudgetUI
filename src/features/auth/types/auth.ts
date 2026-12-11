export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginMfaResponse {
  mfaChallengeToken: string | null;
  mfaEnrollmentToken: string | null;
  mfaEnrollmentRequired: boolean;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  expiresAt: string;
}

export interface RegisterRequest {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  password: string;
}

export interface MfaSetupResponse {
  secret: string;
  otpAuthUri: string;
}

export interface AuthTokenResponse {
  accessToken: string;
  expiresAt: string;
}
