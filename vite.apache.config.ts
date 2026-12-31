import path from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

/**
 * Static SPA production build for single-port XAMPP Apache deployment
 * (outputs index.html + assets/ to dist-apache/).
 */
export default defineConfig({
  plugins: [tailwindcss(), react()],
  define: {
    "import.meta.env.VITE_SPA_BUILD": JSON.stringify("true"),
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    outDir: "dist-apache",
    emptyOutDir: true,
  },
});
