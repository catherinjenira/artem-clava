import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const springTarget = process.env.SPRING_API_TARGET || "http://127.0.0.1:8080";

const proxyConfig = {
  "/api": {
    target: springTarget,
    changeOrigin: true
  },
  "/image-api": {
    target: springTarget,
    changeOrigin: true,
    rewrite: (path) => path.replace(/^\/image-api/, "/api/images")
  }
};

export default defineConfig({
  plugins: [react()],
  base: "./",
  server: {
    proxy: proxyConfig
  },
  preview: {
    proxy: proxyConfig
  }
});
