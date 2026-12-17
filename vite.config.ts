// vite.config.ts
import { defineConfig } from "vite";
import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import tsconfigPaths from "vite-tsconfig-paths";
import netlifyPlugin from "@netlify/vite-plugin-react-router";

export default defineConfig({
  server: {
    watch: {
      ignored: ["**/test-artifacts/**"],
    },
  },
  plugins: [
    reactRouter(),
    tsconfigPaths(),
    tailwindcss(),
    ...(process.env.MORSEWORDS_NETLIFY_STATIC === "1" ? [] : [netlifyPlugin()]),
  ],
  build: {
    sourcemap: false, // disables sourcemap lookups for all deps
  },
});
