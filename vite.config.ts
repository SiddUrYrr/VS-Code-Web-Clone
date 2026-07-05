import path from "path"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

// https://vite.dev/config/
export default defineConfig({
  base: './',
  plugins: [react()],
  server: {
    port: Number(process.env.PORT) || 3000,
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    rollupOptions: {
      output: {
        // Split large, rarely-changing vendor code into its own chunks so the
        // main app bundle stays small and these can be cached independently.
        manualChunks: {
          react: ["react", "react-dom", "react-router"],
          monaco: ["@monaco-editor/react", "monaco-editor"],
        },
      },
    },
  },
});
