import React from "react";
import ReactDOM from "react-dom/client";
import { RouterProvider } from "react-router-dom";
import { router } from "./app/router.tsx";
import "./index.css";
import { Provider } from "react-redux";
import { store } from "./app/store/store.ts";
import { AuthInitializer } from "./features/auth/AuthInitializer.tsx";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <Provider store={store}>
      <AuthInitializer>
        <RouterProvider router={router} />
      </AuthInitializer>
    </Provider>
  </React.StrictMode>,
);
