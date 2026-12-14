import { readdirSync, readFileSync } from "node:fs"
import { resolve } from "node:path"

import { z } from "zod"

/*
 * The component list: `meta/<name>.json` for each component and block, ordered
 * by `categories.json`. The CLI's catalog is generated from the same files
 * (`scripts/gen-catalog.mjs`).
 *
 * Plain `node:fs` rather than `import.meta.glob`, because two readers need it:
 * the Astro components, which Vite could serve, and `blume.config.ts`, which
 * Blume loads in Node before Vite exists.
 *
 * Anchored on the working directory, not on `import.meta.url`: every `blume`
 * command runs from `apps/docs`, and the bundle Astro writes this module into
 * sits at a different depth from the source file.
 */
const META_DIR = resolve(process.cwd(), "meta")
const CATEGORIES_FILE = resolve(process.cwd(), "categories.json")

const RawMeta = z.object({
  name: z.string(),
  type: z.enum(["component", "block"]).default("component"),
  title: z.string(),
  description: z.string(),
  /* what a block is for — the filter on `/blocks`; absent on components */
  categories: z.array(z.string()).default([]),
  /* element entry points, when a page is not just the one named after it */
  entries: z.array(z.string()).optional(),
})

const Categories = z.array(
  z.object({
    slug: z.string(),
    label: z.string(),
    components: z.array(z.string()),
  })
)

/** A meta file joined to the category that lists it. */
export type ComponentMeta = Readonly<z.infer<typeof RawMeta>> & {
  readonly category: string
  readonly categorySlug: string
}

/** A malformed file fails the build here, naming it. */
function readJson<T>(path: string, schema: z.ZodType<T>): T {
  return schema.parse(JSON.parse(readFileSync(path, "utf8")))
}

export const categories = readJson(CATEGORIES_FILE, Categories)

function buildComponents(): readonly ComponentMeta[] {
  const files = new Map(
    readdirSync(META_DIR)
      .filter((file) => file.endsWith(".json"))
      .map((file) => {
        const raw = readJson(resolve(META_DIR, file), RawMeta)
        return [raw.name, raw] as const
      })
  )
  return categories.flatMap((category) =>
    category.components.flatMap((name) => {
      const raw = files.get(name)
      if (raw === undefined) return []
      return [
        {
          ...raw,
          category: category.label,
          categorySlug: category.slug,
        },
      ]
    })
  )
}

/*
 * Ordered by category, so the sidebar, the overview grid and the previous and
 * next links all walk the same sequence.
 */
export const COMPONENTS: readonly ComponentMeta[] = buildComponents()

export function findComponent(name: string): ComponentMeta | undefined {
  return COMPONENTS.find((component) => component.name === name)
}
