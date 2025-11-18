import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { visualizer } from "rollup-plugin-visualizer";

// https://vitejs.dev/config/
export default defineConfig({
  server: {
    host: "0.0.0.0",
    port: 3000,
    strictPort: true,
    open: true,
    // Enable HMR
    hmr: {
      clientPort: 3000,
    },
    // API proxy to backend
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
        secure: false,
      },
    },
  },
  plugins: [
    react(),
    // Optional: Visualize bundle size
    visualizer({
      open: true,
      gzipSize: true,
      brotliSize: true,
    }),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  // Environment variables
  define: {
    "process.env": process.env,
  },
  // Build configuration
  build: {
    outDir: "dist",
    sourcemap: true,
    minify: "esbuild",
    target: "esnext",
  },
  // Handle .env files
  envPrefix: "VITE_",
  // Improve development server performance
  optimizeDeps: {
    include: [
      "@supabase/supabase-js",
      "@supabase/auth-helpers-react",
      "react",
      "react-dom",
      "react-router-dom",
    ],
    exclude: ["better-sqlite3"], // Exclude native modules
  },
  // Handle environment variables
  envDir: "./",
});