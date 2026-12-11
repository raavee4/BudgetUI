import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../slice/authSlice";
import errorReducer from "../slice/errorSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    error: errorReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
