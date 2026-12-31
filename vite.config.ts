import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { imagetools } from "vite-imagetools";

export default defineConfig({
  base: "./",
  plugins: [
    react(),
    imagetools({
      defaultDirectives: new URLSearchParams({ format: "webp", quality: "84" }),
    }),
  ],
  build: {
    rolldownOptions: {
      input: ["index.html", "colecao.html", "checkout.html"],
    },
  },
});
