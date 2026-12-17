import { defineConfig } from "vite";
import { resolve } from "node:path";
import { realpathSync } from "node:fs";

const root = import.meta.dirname;
const repo = resolve(root, "../..");
export default defineConfig({
  root,
  publicDir: resolve(repo, "public"),
  cacheDir: resolve(repo, "node_modules/.vite-basketball"),
  assetsInclude: ["**/*.motion"],
  optimizeDeps: { exclude: ["three/addons/loaders/KTX2Loader.js"] },
  build: { copyPublicDir: false },
  server: {
    host: "127.0.0.1",
    port: 5191,
    strictPort: true,
    fs: {
      allow: [repo, realpathSync(resolve(repo, "node_modules"))],
      deny: [
        ".env",
        ".env.*",
        "*.{crt,pem,key}",
        "**/.git/**",
        "**/.refs/**",
        "**/references/**",
      ],
    },
  },
});
