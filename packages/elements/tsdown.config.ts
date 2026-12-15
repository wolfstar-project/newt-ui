import { defineConfig } from "tsdown"

// One entry per element. Nothing is bundled for a consumer: the CLI copies
// `src/<name>.ts` (and `base.ts`) into the project, so this build only checks
// that every element compiles on its own.
export default defineConfig({
  entry: ["src/button.ts", "src/modal.ts", "src/select-menu.ts"],
  format: "esm",
  platform: "browser",
  dts: false,
  clean: true,
  target: "es2022",
  attw: { enabled: false },
  publint: { enabled: false },
})
