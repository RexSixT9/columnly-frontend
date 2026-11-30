import path from "path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      "/api/v1": {
        target: "http://localhost:3000",
        changeOrigin: true,
      },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: "react-vendor",
              test: /node_modules[\\/](?:react|react-dom|scheduler)[\\/]/,
              priority: 4,
            },
            {
              name: "router-vendor",
              test: /node_modules[\\/]react-router[\\/]/,
              priority: 3,
            },
            {
              name: "motion-vendor",
              test: /node_modules[\\/](?:motion|motion-dom|motion-utils)[\\/]/,
              priority: 3,
            },
            {
              name: "radix-vendor",
              test: /node_modules[\\/](?:@radix-ui|radix-ui)[\\/]/,
              priority: 3,
            },
            {
              name: "icons-vendor",
              test: /node_modules[\\/](?:lucide-react|@tabler[\\/]icons-react)[\\/]/,
              priority: 2,
            },
          ],
        },
      },
    },
  },
})