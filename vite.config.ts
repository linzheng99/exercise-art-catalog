import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: "./",
  build: {
    rolldownOptions: {
      input: ["index.html", "muscles/index.html", "catalog/index.html", "exercise/index.html", "activities/index.html", "plans/index.html"].map((path) =>
        fileURLToPath(new URL(path, import.meta.url)),
      ),
    },
  },
  publicDir: ".generated/public",
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  server: { host: "127.0.0.1", port: 4173, strictPort: true },
  preview: { host: "127.0.0.1", port: 4173, strictPort: true },
});
