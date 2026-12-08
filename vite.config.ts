import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    host: "0.0.0.0",
    port: 3000,
    strictPort: true,
    allowedHosts: ["3000-isufe3f6j4psk1zjr81l3-fe72baed.sg2.manus.computer"],
  },
});
