import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import svgr from "vite-plugin-svgr";
import { nodePolyfills } from "vite-plugin-node-polyfills";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    svgr(),
    // ✅ Polyfills pour Node.js (nécessaire pour sockjs-client, etc.)
    nodePolyfills({
      // ✅ Activer les polyfills pour les modules Node.js
      include: [
        "buffer",
        "process",
        "util",
        "stream",
        "crypto",
        "events",
        "path",
        "fs",
        "http",
        "https",
        "zlib",
        "url",
        "net",
        "dns",
        "tls",
        "assert",
        "constants",
        "os",
        "punycode",
        "querystring",
        "string_decoder",
        "timers",
        "vm",
      ],
      // ✅ Ajouter les globals manquants
      globals: {
        global: true,
        Buffer: true,
        process: true,
      },
      // ✅ Polyfill pour les modules Node.js
      protocolImports: true,
      // ✅ Override les modules
      overrides: {
        // Utiliser le polyfill pour crypto (nécessaire pour sockjs-client)
        crypto: "crypto-browserify",
      },
    }),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      // ✅ Alias pour les modules Node.js (fallback)
      stream: "stream-browserify",
      buffer: "buffer",
      util: "util",
      process: "process/browser",
      crypto: "crypto-browserify",
    },
  },
  // ✅ Optimisation des dépendances
  optimizeDeps: {
    include: [
      "sockjs-client",
      "stompjs",
      "buffer",
      "process",
      "crypto-browserify",
    ],
  },
  define: {
    // ✅ Définir global pour les navigateurs
    global: "globalThis",
    // ✅ Définir process pour les navigateurs
    "process.env": {},
  },
});