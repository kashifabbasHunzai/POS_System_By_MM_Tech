import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
export default defineConfig({ plugins: [react()], base: "/", build: { rollupOptions: { output: { manualChunks: { react: ["react","react-dom"], firebase: ["firebase/app","firebase/firestore","firebase/auth"] } } }, minify: "esbuild", chunkSizeWarningLimit: 900, cssCodeSplit: true } });
