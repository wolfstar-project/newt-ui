/*
 * What `@newtui/elements` defines, for `newtui migrate elements`.
 * `catalog.json` is generated from the elements manifest by
 * `scripts/gen-catalog.mjs`, and the build inlines it.
 */
import data from "../catalog.json" with { type: "json" }

export type CatalogItem = (typeof data.components)[number]

export const CATALOG: readonly CatalogItem[] = data.components

export function findItem(name: string): CatalogItem | undefined {
  return CATALOG.find((item) => item.name === name)
}
