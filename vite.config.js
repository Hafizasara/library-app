import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // When running `vite` alone, this forwards /api calls to
      // `vercel dev` running on port 3000. If you run everything
      // through `vercel dev` instead, this proxy is not needed.
      "/api": "http://localhost:3000",
    },
  },
});
