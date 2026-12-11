import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import type { RootState } from "../store/store";
interface AuthState {
  accessToken: string | null;
  expiresAt: string | null;
}

const initialState: AuthState = {
  accessToken: null,
  expiresAt: null,
};

interface AuthPayload {
  accessToken: string;
  expiresAt: string;
}

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setCredentials: (state, action: PayloadAction<AuthPayload>) => {
      state.accessToken = action.payload.accessToken;
      state.expiresAt = action.payload.expiresAt;
    },
    logout: (state) => {
      state.accessToken = null;
      state.expiresAt = null;
    },
  },
});

export const selectAuth = (state: RootState) => state.auth;
export const selectIsAuthenticated = (state: RootState) =>
  !!state.auth.accessToken;

export const { setCredentials, logout } = authSlice.actions;

export default authSlice.reducer;
