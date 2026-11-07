import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // proxy to the API in dev, so no CORS needed
    proxy: { "/api": "http://localhost:5000" },
  },
});
