import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  define: {
    'process.env.NODE_ENV': '"production"'
  },
  build: {
    outDir: "dist/embed",
    emptyOutDir: true,
    rollupOptions: {
      input: "src/embed-chat.jsx",
      output: {
        entryFileNames: "chat-widget.js",
        format: "iife", // Immediately Invoked Function Expression for direct browser use
        name: "OracChatWidget"
      },
    },
  },
});
