import { defineConfig } from "vite";
import babel from "@rolldown/plugin-babel";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import * as path from "node:path";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    // React Compiler : mémoïse composants et hooks à la compilation.
    babel({ presets: [reactCompilerPreset()] }),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "src"),
    },
  },
  optimizeDeps: {
    include: ["i18next-resources-to-backend", "lucide-react"],
  },
  server: {
    port: 4100,
    proxy: {
      "/api": {
        target: "http://localhost:20800",
        changeOrigin: true,
      },
      // Temporaire : disparait le jour ou les assets passent sur S3.
      "/uploads": {
        target: "http://localhost:20800",
        changeOrigin: true,
      },
    },
  },
});
