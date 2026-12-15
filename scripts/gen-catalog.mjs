/**
 * Writes `packages/cli/src/catalog.json`: each entry point of
 * `@newtui/elements` with the elements it defines and their attributes,
 * events and slots, read from the elements manifest. `newtui migrate elements`
 * checks a component's props against it.
 *
 * `--check` writes nothing and fails when the committed file is stale.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs"
import { dirname, resolve } from "node:path"
import { fileURLToPath } from "node:url"

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..")
const target = resolve(root, "packages/cli/src/catalog.json")

const readJson = (path) => JSON.parse(readFileSync(path, "utf8"))

const manifest = readJson(
  resolve(root, "packages/elements/custom-elements.json")
)

const components = manifest.modules
  .map((module) => ({
    name: module.path.replace(/^.*\//, "").replace(/\.[jt]s$/, ""),
    elements: module.declarations.map((declaration) => ({
      tag: declaration.tagName,
      attributes: declaration.attributes.map((attribute) => ({
        name: attribute.name,
        type: attribute.type.text,
      })),
      events: declaration.events.map((event) => event.name),
      slots: declaration.slots.map((slot) => slot.name),
    })),
  }))
  .toSorted((a, b) => (a.name < b.name ? -1 : 1))

const catalog = { components }

if (process.argv.includes("--check")) {
  const current = existsSync(target) ? readJson(target) : undefined
  if (JSON.stringify(current) !== JSON.stringify(catalog)) {
    console.error(
      "packages/cli/src/catalog.json is stale. Run `node scripts/gen-catalog.mjs`."
    )
    process.exit(1)
  }
} else {
  writeFileSync(target, `${JSON.stringify(catalog, null, 2)}\n`)
  console.log(`catalog: ${components.length} entry points`)
}
