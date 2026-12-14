import manifest from "../../../../packages/elements/custom-elements.json"

/*
 * What the component pages say about `@newtui/elements`: which entry points a
 * page is about, and the API of the elements they define. The API comes from
 * the generated manifest and the notes from each element's doc comment, so
 * neither is written twice.
 *
 * Vite-only, like `registry.ts`: `?raw` globs are.
 */

const sources = import.meta.glob<string>(
  [
    "../../../../packages/elements/src/*.ts",
    "!../../../../packages/elements/src/*.d.ts",
    "!../../../../packages/elements/src/*.test.ts",
  ],
  { query: "?raw", import: "default", eager: true }
)

export interface ElementDeclaration {
  readonly tag: string
  readonly className: string
  readonly attributes: readonly { name: string; type: string }[]
  readonly events: readonly string[]
  readonly slots: readonly string[]
  readonly parts: readonly string[]
}

const modules = new Map<string, readonly ElementDeclaration[]>(
  manifest.modules.map((module) => [
    module.path.slice("src/".length, -".ts".length),
    module.declarations.map((declaration) => ({
      tag: declaration.tagName,
      className: declaration.name,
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

/** Pages whose entry points are not just the one named after them. */
const PAGE_ENTRIES = new Map<string, readonly string[]>(
  Object.entries({
    "checkbox-group": ["checkbox-group", "checkbox"],
    "context-menu": ["context-menu", "menu-item"],
    dropdown: ["dropdown", "menu-item"],
    "entity-select": ["entity-select", "select-menu"],
    "form-fields": ["input", "textarea", "select", "switch", "checkbox"],
    scrollbar: ["scroll-area"],
    "slash-command-suggestions": ["command-suggestions"],
  })
)

/** The entry point each tag is defined in. */
const entryOfTag = new Map(
  [...modules].flatMap(([entry, declarations]) =>
    declarations.map((declaration) => [declaration.tag, entry] as const)
  )
)

/**
 * The entry points a page imports. A component's page names its own; a block,
 * which has no element of its own, needs whatever its demo writes.
 */
export function pageEntries(name: string, demo: string): readonly string[] {
  const own = PAGE_ENTRIES.get(name) ?? (modules.has(name) ? [name] : undefined)
  if (own !== undefined) return own
  const used = [...demo.matchAll(/<(newt-[a-z0-9-]+)/g)].flatMap(
    (match) => entryOfTag.get(match[1] ?? "") ?? []
  )
  return [...new Set(used)].toSorted()
}

export function elementsOf(entry: string): readonly ElementDeclaration[] {
  return modules.get(entry) ?? []
}

/** The doc comment above a class in its source file, without the stars. */
export function elementNotes(
  entry: string,
  className: string
): string | undefined {
  const path = Object.keys(sources).find((key) =>
    key.endsWith(`/src/${entry}.ts`)
  )
  const source = path === undefined ? undefined : sources[path]
  const comment = source?.match(
    new RegExp(
      `/\\*\\*((?:(?!\\*/)[\\s\\S])*)\\*/\\s*export (?:const|class) ${className}\\b`
    )
  )?.[1]
  return comment
    ?.split("\n")
    .map((line) => line.replace(/^\s*\* ?/, ""))
    .join("\n")
    .trim()
}
