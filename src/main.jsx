import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { Provider } from "react-redux";
import { store } from "./redux/store";

import { AuthProvider } from "./context/AuthProvider";

import { ThemeProvider } from "./context/ThemeProvider";
import App from "./App.jsx";
import "./index.css";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,

      gcTime: 10 * 60 * 1000,

      refetchOnWindowFocus: false,

      refetchOnReconnect: true,

      refetchInterval: false,

      retry: (failureCount, error) => {
        if (
          error?.code === "resource-exhausted" ||
          error?.code === "permission-denied" ||
          error?.code === "unauthenticated" ||
          error?.status === 429 ||
          error?.response?.status === 429
        ) {
          return false;
        }

        return failureCount < 1;
      },
    },

    mutations: {
      retry: false,
    },
  },
});

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <AuthProvider>
            <ThemeProvider>
              <App />
            </ThemeProvider>
          </AuthProvider>
        </BrowserRouter>
      </QueryClientProvider>
    </Provider>
  </React.StrictMode>,
);
