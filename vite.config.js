import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: "firebase",
              test: /node_modules[\\/](?:firebase|@firebase)[\\/]/,
              priority: 30,
              entriesAware: true,
              maxSize: 450 * 1024,
            },
            {
              name: "react",
              test: /node_modules[\\/](?:react|react-dom|react-router|react-router-dom|scheduler)[\\/]/,
              priority: 20,
              entriesAware: true,
              maxSize: 450 * 1024,
            },
            {
              name: "state",
              test: /node_modules[\\/](?:@reduxjs[\\/]toolkit|react-redux|redux|redux-thunk|reselect|immer|@tanstack[\\/]react-query|@tanstack[\\/]query-core)[\\/]/,
              priority: 10,
              entriesAware: true,
              maxSize: 450 * 1024,
            },
            {
              name: "motion",
              test: /node_modules[\\/](?:motion|motion-dom|motion-utils)[\\/]/,
              entriesAware: true,
              maxSize: 450 * 1024,
            },
            {
              name: "ui-vendor",
              test: /node_modules[\\/](?:react-icons|react-hot-toast|qrcode\.react|formik|yup)[\\/]/,
              entriesAware: true,
              maxSize: 450 * 1024,
            },
          ],
        },
      },
    },
  },
  server: {
    headers: {
      "Cross-Origin-Opener-Policy": "same-origin-allow-popups"
    }
  }
});