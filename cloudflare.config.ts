import * as entrypoint from "./worker/index.ts" with { type: "cf-worker" };
import { bindings, defineConfig, exports } from "cf/config";
export default defineConfig(({ mode }) => ({
  worker: {
    entrypoint,
    exports: {
      CampusRoom: exports.durableObject({ storage: "sqlite" }),
      Profile: exports.durableObject({ storage: "sqlite" }),
      Admin: exports.durableObject({ storage: "sqlite" }),
    },
    // Local test settings from .dev.vars: a signed-in user, and a cheat that
    // gives that user everything. `vite build --mode cheat` keeps them in a
    // production build for `vite preview`.
    env:
      mode === "development" || mode === "cheat"
        ? { DEV_EMAIL: bindings.secret(), CHEAT: bindings.secret() }
        : {},
    name: "waterloo",
    compatibilityDate: "2026-12-11",
    domains: ["waterloo.hanzpo.com"],
    observability: { enabled: false },
  },
}));
