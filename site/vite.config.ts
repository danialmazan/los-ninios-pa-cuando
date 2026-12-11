/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

const path = (p: string) => fileURLToPath(new URL(p, import.meta.url));

// Published at https://danielalmazan.com/los-ninios-pa-cuando/ (override with BASE_PATH).
export default defineConfig({
  base: process.env.BASE_PATH ?? "/los-ninios-pa-cuando/",
  plugins: [react()],
  // The text tokens are bundled straight from the pipeline's export.
  resolve: { alias: { "@exports": path("../exports/web/v1") } },
  server: { fs: { allow: [path("."), path("../exports/web/v1")] } },
  build: {
    target: "es2022",
    sourcemap: false,
    rolldownOptions: { input: {
      es: path("./index.html"), en: path("./en/index.html"),
      methodsEs: path("./metodologia/index.html"), methodsEn: path("./en/methodology/index.html"),
    } },
  },
  test: { environment: "node", include: ["src/**/*.test.ts"] },
});
