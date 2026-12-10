import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const API = "https://localhost:7218";

export default defineConfig({
    plugins: [react()],
    server: {
        port: 5173,
        proxy: {
            "/api": {
                target: API,
                changeOrigin: true,
                secure: false,
            },
        },
    },
});