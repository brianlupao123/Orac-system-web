import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  base: "/Orac-system-web/",
  plugins: [react()],
  server: { 
    proxy: { 
      "/api/public": "http://localhost:5050" 
    } 
  },
});
