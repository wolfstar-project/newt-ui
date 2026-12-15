import { defineConfig } from "vitest/config"

export default defineConfig({
  test: {
    // jsdom has no `<dialog>.showModal()` and no form association, so
    // `src/test-setup.ts` stubs both. Phase 2 should move to a real browser.
    environment: "jsdom",
    // Without this a stylesheet imported with `?raw` is an empty string.
    css: { include: /.+/ },
    include: ["src/**/*.test.ts"],
    setupFiles: ["src/test-setup.ts"],
  },
})
