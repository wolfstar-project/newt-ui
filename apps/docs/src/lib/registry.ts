import { pageEntries } from "./elements"
import type { ComponentMeta } from "./registry-meta"
import { SITE } from "./site"

/*
 * The demos the component pages render and show. Each is a plain HTML file in
 * `demos/`, named after the registry item, and it is both the live example and
 * the source in the Code tab. The component list itself is `registry-meta.ts`,
 * which `blume.config.ts` reads too; this module is Vite-only, because `?raw`
 * globs are.
 */

export type { ComponentMeta } from "./registry-meta"
export { categories, COMPONENTS, findComponent } from "./registry-meta"

const demos = import.meta.glob<string>("../../demos/*.html", {
  query: "?raw",
  import: "default",
  eager: true,
})

export function demoSource(name: string): string {
  const source = demos[`../../demos/${name}.html`]
  /* A page with no demo is a gap in the docs; fail the build on it. */
  if (source === undefined) throw new Error(`No demo at demos/${name}.html.`)
  return source.trim()
}

export const PACKAGE = "@newtui/elements"

/** The import lines a project needs for one page's elements. */
export function importLines(name: string): string {
  return [
    `import "${PACKAGE}/tokens.css"`,
    ...pageEntries(name, demoSource(name)).map(
      (entry) => `import "${PACKAGE}/${entry}"`
    ),
  ].join("\n")
}

/**
 * The "copy prompt" text of a component page: what to install, what to import
 * and the example, for an assistant to add it without the CLI.
 */
export function componentPrompt(meta: ComponentMeta): string {
  return [
    `Add the ${meta.title} from ${SITE.name} (${SITE.url}) to this project. ${meta.description}`,
    `${SITE.name} is a set of Custom Elements: install the package \`${PACKAGE}\`, do not copy or rewrite the components.`,
    "Import:",
    "```js",
    importLines(meta.name),
    "```",
    "Example markup:",
    "```html",
    demoSource(meta.name),
    "```",
    "In React, Vue or Svelte, also add the matching types package (`@newtui/react-types`, `@newtui/vue-types` or `@newtui/svelte-types`).",
  ].join("\n\n")
}
