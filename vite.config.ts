import { defineConfig } from "vite";
import { cloudflare } from "@cloudflare/vite-plugin";
import { revisions } from "./scripts/game-assets.ts";
export default defineConfig(({ command }) => ({
  plugins: [cloudflare()],
  // Worktrees share node_modules, and servers must not share this cache.
  cacheDir: ".vite",
  server: {
    fs: {
      // Preserve Vite's default exclusions when extending the list.
      deny: [
        ".env",
        ".env.*",
        "*.{crt,pem,key,p12,pfx,cer,der}",
        ".npmrc",
        ".yarnrc.yml",
        "**/.git/**",
        "**/references/facilities/**",
        "**/.refs/facilities/**",
        "**/.refs/**/*.pdf",
      ],
    },
  },
  define: {
    __GAME_REVISIONS__: JSON.stringify(
      command === "build" ? revisions("public") : {},
    ),
  },
  build: { chunkSizeWarningLimit: 850 },
}));
