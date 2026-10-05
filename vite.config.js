import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: { 
    proxy: { 
      // Proxy public booking/enquiry calls to the ORAC-IOS integration backend running on 5050
      "/api/public": "http://localhost:5050" 
    } 
  },
});
