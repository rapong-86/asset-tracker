import { defineConfig, loadEnv } from "vite";
import laravel from "laravel-vite-plugin";
import { bunny } from "laravel-vite-plugin/fonts";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
    const appUrl = new URL(loadEnv(mode, process.cwd(), "").APP_URL ?? "http://localhost:8000");
    const devServerHost = appUrl.hostname;

    return {
        plugins: [
            laravel({
                input: ["resources/css/app.css", "resources/js/app.jsx"],
                refresh: true,
                fonts: [
                    bunny("Instrument Sans", {
                        weights: [400, 500, 600],
                    }),
                ],
            }),
            tailwindcss(),
            react(),
        ],
        server: {
            host: devServerHost,
            hmr: {
                host: devServerHost,
            },
            watch: {
                ignored: ["**/storage/framework/views/**"],
            },
        },
    };
});
