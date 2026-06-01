import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { "@": path.resolve(__dirname, "src") },
  },
  // host: true 监听 0.0.0.0，避免仅 127.0.0.1 时部分环境下 localhost/IPv6 打不开
  server: {
    host: true,
    port: 5173,
    // 5173 被占用时改用下一个空闲端口，避免直接启动失败、「网站打不开」
    strictPort: false,
  },
  preview: {
    host: true,
    port: 4173,
    strictPort: false,
  },
});
