import { readFile } from "node:fs/promises"
import { dirname, resolve } from "node:path"

import { defineConfig } from "tsdown"

/** Vite's `?raw`, which Rolldown does not do: the file's text as a string. */
const raw = {
  name: "newt-raw",
  resolveId(id: string, importer?: string) {
    if (!id.endsWith("?raw") || !importer) return null
    return resolve(dirname(importer), id)
  },
  async load(id: string) {
    if (!id.endsWith("?raw")) return null
    const text = await readFile(id.slice(0, -"?raw".length), "utf8")
    return `export default ${JSON.stringify(text)}`
  },
}

// One entry per element, so `import "@newtui/elements/button"` pulls in that
// element and the shared base only. The component stylesheets are the
// registry's own `.css` files, imported as text.
export default defineConfig({
  entry: ["src/*.ts", "!src/*.test.ts", "!src/*.d.ts", "!src/test-*.ts"],
  format: "esm",
  platform: "browser",
  dts: false,
  clean: true,
  minify: true,
  target: "es2022",
  plugins: [raw],
  // The `--newt-*` tokens the elements read; one stylesheet for the page.
  copy: [{ from: "../cli/registry/html/tokens.css", to: "dist" }],
  attw: { enabled: false },
  publint: { enabled: false },
})
