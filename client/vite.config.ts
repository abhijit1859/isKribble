import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const serverUrl = env.VITE_SERVER_URL || "http://localhost:3000";

  return {
    server: {
      proxy: {
        "/socket.io": {
          target: serverUrl,
          ws: true,
        },
      },
    },
    plugins: [react(), tailwindcss()],
  };
});
