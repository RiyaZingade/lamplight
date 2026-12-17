import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const src = fileURLToPath(new URL("./src", import.meta.url));

/* Builds one script and one stylesheet into ../assets/widgets, which the static
   site loads. React stays external and is read from window.React / window.ReactDOM. */
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: [
      { find: /^react\/jsx(-dev)?-runtime$/, replacement: `${src}/jsx-runtime-shim.ts` },
      { find: "@", replacement: src },
    ],
  },
  define: { "process.env.NODE_ENV": JSON.stringify("production") },
  build: {
    outDir: "../assets/widgets",
    emptyOutDir: true,
    lib: {
      entry: `${src}/main.tsx`,
      name: "LamplightWidgetsBundle",
      formats: ["iife"],
      fileName: () => "widgets.js",
      cssFileName: "widgets",
    },
    rollupOptions: {
      external: ["react", "react-dom", "react-dom/client"],
      output: { globals: { react: "React", "react-dom": "ReactDOM", "react-dom/client": "ReactDOM" } },
    },
  },
});
