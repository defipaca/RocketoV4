import react from "@vitejs/plugin-react";
import path from "path";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  define: {
    global: "globalThis",
  },
  resolve: {
    alias: {
      process: "process/browser",
      "@": path.resolve(__dirname, "./src"),
      "@rocketo/ui": path.resolve(__dirname, "../../packages/ui/src"),
      "@rocketo/domain": path.resolve(__dirname, "../../packages/domain/src"),
      "@rocketo/data": path.resolve(__dirname, "../../packages/data/src"),
      "@rocketo/services": path.resolve(
        __dirname,
        "../../packages/services/src"
      ),
      "@rocketo/config": path.resolve(__dirname, "../../packages/config/src"),
    },
  },
  optimizeDeps: {
    exclude: ["lucide-react"],
  },
  server: {
    port: 3000,
  },
  build: {
    outDir: "dist",
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ["react", "react-dom"],
          router: ["react-router-dom"],
          clerk: ["@clerk/clerk-react"],
        },
      },
    },
  },
});
