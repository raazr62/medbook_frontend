import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import tailwindcss from "@tailwindcss/vite";

const LIVE_API = "https://alrahman87.dmango.online";

export default defineConfig(({ mode }) => {
  // Backend that /api is proxied to in dev/preview. Set API_PROXY_TARGET in
  // .env (or the shell) to use a local Django, e.g. http://127.0.0.1:8000.
  // Not VITE_-prefixed, so it is never exposed to browser code.
  const env = loadEnv(mode, process.cwd(), "");
  const apiProxy = {
    "/api": {
      target: env.API_PROXY_TARGET || LIVE_API,
      changeOrigin: true,
      secure: false,
    },
  };

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        "@": path.resolve(import.meta.dirname, "./src"),
      },
    },
    server: { proxy: apiProxy },
    preview: { proxy: apiProxy },
  };
});
