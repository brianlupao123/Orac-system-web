import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: { 
    proxy: { 
      // Dedicated route for orac-ios lead ingress during local testing
      "/api/leads": {
        target: process.env.VITE_ORAC_IOS_API_HOST || "http://localhost:5050",
        changeOrigin: true,
      },
      // Preserved routes for standalone demo server (chat assistant, survey slots, demo enquiries)
      "/api": {
        target: process.env.VITE_DEMO_SERVER_HOST || "http://localhost:4000",
        changeOrigin: true,
      }
    } 
  },
});
