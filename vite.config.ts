import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base "./" : the build runs from any folder (artifact, static host, sub-path)
export default defineConfig({ plugins: [react()], base: "./", build: { outDir: "docs", emptyOutDir: true } });
