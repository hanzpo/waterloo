import * as entrypoint from "./worker/index.ts" with { type: "cf-worker" };
import { defineConfig, exports } from "cf/config";
export default defineConfig({
  worker: {
    entrypoint,
    exports: {
      CampusRoom: exports.durableObject({ storage: "sqlite" }),
      Profile: exports.durableObject({ storage: "sqlite" }),
      Admin: exports.durableObject({ storage: "sqlite" }),
    },
    name: "waterloo",
    compatibilityDate: "2026-12-11",
    domains: ["waterloo.hanzpo.com"],
    observability: { enabled: false },
  },
});
