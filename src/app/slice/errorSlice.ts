import { createSlice } from "@reduxjs/toolkit";

const errorSlice = createSlice({
  name: "error",
  initialState: {
    visible: false,
  },
  reducers: {
    showUnexpectedError: (state) => {
      state.visible = true;
    },
    clearUnexpectedError: (state) => {
      state.visible = false;
    },
  },
});

export const { showUnexpectedError, clearUnexpectedError } = errorSlice.actions;

export default errorSlice.reducer;
