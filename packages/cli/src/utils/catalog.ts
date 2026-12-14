/*
 * The component list the CLI and its MCP server answer from. `catalog.json`
 * is generated from the documentation and the elements manifest by
 * `scripts/gen-catalog.mjs`, and the build inlines it.
 */
import data from "../catalog.json" with { type: "json" }

export type CatalogItem = (typeof data.components)[number]

export const ELEMENTS_PACKAGE = "@newtui/elements"
export const TOKENS_IMPORT = `${ELEMENTS_PACKAGE}/tokens.css`

export const CATALOG: readonly CatalogItem[] = data.components

export function findItem(name: string): CatalogItem | undefined {
  return CATALOG.find((item) => item.name === name)
}

/** Case-insensitive over name, title and description; blank matches all. */
export function searchItems(query: string, type?: string): CatalogItem[] {
  const needle = query.trim().toLowerCase()
  return CATALOG.filter(
    (item) =>
      (type === undefined || type === "all" || item.type === type) &&
      `${item.name} ${item.title} ${item.description}`
        .toLowerCase()
        .includes(needle)
  )
}

/** The items behind some names; an unknown name fails, naming near matches. */
export function requireItems(names: readonly string[]): CatalogItem[] {
  return names.map((name) => {
    const item = findItem(name)
    if (item) return item
    const near = searchItems(name)
      .slice(0, 3)
      .map((match) => match.name)
    throw new Error(
      `No component called "${name}".${
        near.length > 0 ? ` Did you mean ${near.join(", ")}?` : ""
      } See \`newtui list\`.`
    )
  })
}

/** The import lines a project needs to use these items. */
export function importLines(items: readonly CatalogItem[]): string[] {
  const entries = new Set(items.flatMap((item) => item.entries))
  return [
    `import "${TOKENS_IMPORT}"`,
    ...[...entries].map((entry) => `import "${ELEMENTS_PACKAGE}/${entry}"`),
  ]
}
