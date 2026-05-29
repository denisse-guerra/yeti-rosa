import react from "@vitejs/plugin-react";
import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";

// GitHub Pages serves project sites from /repo-name/
const repoName = "yeti-rosa";

export default defineConfig({
  base: process.env.GITHUB_PAGES === "true" ? `/${repoName}/` : "/",
  plugins: [react()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
});
