import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig, type Plugin } from "vite";
import tsconfigPaths from "vite-tsconfig-paths";
import { policyMode } from "./src/data/policies";

function policyModeWarning(): Plugin {
  return {
    name: "policy-mode-warning",
    apply: "build",
    buildStart() {
      if (policyMode === "demo") {
        this.warn(
          'POLICY MODE IS DEMO: policy pages stay public with draft placeholders and noindex. Set policyMode to "live" in src/data/policies.ts before launch.',
        );
      }
    },
  };
}

export default defineConfig({
  plugins: [
    policyModeWarning(),
    tailwindcss(),
    tsconfigPaths({ projects: ["./tsconfig.json"] }),
    tanstackStart({ server: { entry: "server" } }),
    nitro({
      routeRules: {
        "/fonts/**": {
          headers: { "cache-control": "public, max-age=31536000, immutable" },
        },
        "/images/**": {
          headers: { "cache-control": "public, max-age=86400, stale-while-revalidate=604800" },
        },
      },
    }),
    react(),
  ],
});
