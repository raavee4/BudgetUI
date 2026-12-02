import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import type { RootState } from "../../app/store/store";
interface AuthState {
  accessToken: string | null;
  expiresAt: string | null;
  isAuthenticated: boolean;
}

const initialState: AuthState = {
  accessToken: null,
  expiresAt: null,
  isAuthenticated: false,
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
      state.isAuthenticated = true;
    },
    logout: (state) => {
      state.accessToken = null;
      state.expiresAt = null;
      state.isAuthenticated = false;
    },
  },
});

export const selectAuth = (state: RootState) => state.auth;
export const selectIsAuthenticated = (state: RootState) =>
  state.auth.isAuthenticated;

export const { setCredentials, logout } = authSlice.actions;

export default authSlice.reducer;
