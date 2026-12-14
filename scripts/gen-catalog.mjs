/**
 * Writes `packages/cli/src/catalog.json`, the component list the CLI and its
 * MCP server answer from: each page of the documentation joined to the
 * elements it uses (from the elements manifest) and its example markup.
 *
 * `--check` writes nothing and fails when the committed file is stale.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs"
import { dirname, resolve } from "node:path"
import { fileURLToPath } from "node:url"

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..")
const docs = resolve(root, "apps/docs")
const target = resolve(root, "packages/cli/src/catalog.json")

const read = (path) => readFileSync(path, "utf8")
const readJson = (path) => JSON.parse(read(path))

const manifest = readJson(
  resolve(root, "packages/elements/custom-elements.json")
)
const modules = new Map(
  manifest.modules.map((module) => [
    module.path.replace(/^.*\//, "").replace(/\.[jt]s$/, ""),
    module.declarations.map((declaration) => ({
      tag: declaration.tagName,
      attributes: declaration.attributes.map((attribute) => ({
        name: attribute.name,
        type: attribute.type.text,
      })),
      events: declaration.events.map((event) => event.name),
      slots: declaration.slots.map((slot) => slot.name),
      parts: declaration.cssParts.map((part) => part.name),
    })),
  ])
)
const entryOfTag = new Map(
  [...modules].flatMap(([entry, elements]) =>
    elements.map((element) => [element.tag, entry])
  )
)

/** The entry points a page imports, as the docs site works them out. */
function entriesOf(meta, demo) {
  if (meta.entries) return meta.entries
  if (modules.has(meta.name)) return [meta.name]
  const used = [...demo.matchAll(/<(newt-[a-z0-9-]+)/g)].flatMap(
    (match) => entryOfTag.get(match[1]) ?? []
  )
  return [...new Set(used)].toSorted((a, b) => (a < b ? -1 : 1))
}

const components = readJson(resolve(docs, "categories.json")).flatMap(
  (category) =>
    category.components.flatMap((name) => {
      const metaPath = resolve(docs, `meta/${name}.json`)
      if (!existsSync(metaPath)) return []
      const meta = readJson(metaPath)
      const demo = read(resolve(docs, `demos/${name}.html`)).trim()
      const entries = entriesOf(meta, demo)
      return [
        {
          name,
          type: meta.type ?? "component",
          title: meta.title,
          description: meta.description,
          category: category.slug,
          entries,
          elements: entries.flatMap((entry) => modules.get(entry) ?? []),
          example: demo,
        },
      ]
    })
)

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
  console.log(`catalog: ${components.length} components`)
}
