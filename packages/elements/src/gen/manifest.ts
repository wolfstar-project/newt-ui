import type { ElementMeta } from "../base"

/**
 * The part of the Custom Elements Manifest (schema 2.1.0) that the types
 * packages read. `@custom-elements-manifest/analyzer` cannot produce it here:
 * it reads classes, and `defineStatic` makes them at runtime. So the manifest
 * comes from the elements themselves, loaded in a DOM and asked what they
 * declare (`observedAttributes`, `static meta`) and what they render.
 */
export interface Manifest {
  schemaVersion: "2.1.0"
  readme: string
  modules: ManifestModule[]
}

interface ManifestModule {
  kind: "javascript-module"
  path: string
  declarations: ManifestElement[]
  exports: {
    kind: "custom-element-definition"
    name: string
    declaration: { name: string; module: string }
  }[]
}

export interface ManifestElement {
  kind: "class"
  name: string
  tagName: string
  customElement: true
  attributes: { name: string; type: { text: string } }[]
  events: { name: string; type: { text: string } }[]
  slots: { name: string }[]
  cssParts: { name: string }[]
}

/** An element class as `customElements.define` receives it. */
export type ElementClass = CustomElementConstructor & {
  observedAttributes?: readonly string[]
  meta?: ElementMeta
}

const byName = (a: { name: string }, b: { name: string }) =>
  a.name.localeCompare(b.name)

/** `newt-radio-group` is `NewtRadioGroup`: the name the generated types use. */
export const className = (tag: string) =>
  tag
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join("")

const union = (values: readonly string[]) =>
  values.map((value) => JSON.stringify(value)).join(" | ")

/** What an attribute holds, from `static meta`; a string unless it says so. */
function attributeType(name: string, meta: ElementMeta) {
  const values = meta.enums?.[name]
  if (values) return union(values)
  if (meta.flags?.includes(name)) return "boolean"
  if (meta.numbers?.includes(name)) return "number"
  return "string"
}

/** The slot names and part names of a connected element's shadow tree. */
function shadowOf(element: Element) {
  const root = element.shadowRoot
  const slots = new Set<string>()
  const parts = new Set<string>()
  for (const slot of root?.querySelectorAll("slot") ?? []) {
    slots.add(slot.getAttribute("name") ?? "")
  }
  for (const node of root?.querySelectorAll("[part]") ?? []) {
    for (const name of node.getAttribute("part")?.split(/\s+/) ?? []) {
      if (name) parts.add(name)
    }
  }
  return { slots: [...slots].toSorted(), parts: [...parts].toSorted() }
}

/**
 * Describes one defined element. It is created and attached so that it
 * renders: slots and parts are read from the shadow tree it builds, not
 * declared a second time.
 */
export function describeElement(
  tag: string,
  ctor: ElementClass
): ManifestElement {
  const meta = ctor.meta ?? {}
  const names = new Set<string>([
    // `data-*` observed attributes are the elements talking to each other.
    ...(ctor.observedAttributes ?? []).filter((n) => !n.startsWith("data-")),
    ...(meta.attributes ?? []),
    ...(meta.flags ?? []),
    ...(meta.numbers ?? []),
    ...Object.keys(meta.enums ?? {}),
  ])
  const element = document.createElement(tag)
  document.body.append(element)
  const { slots, parts } = shadowOf(element)
  element.remove()
  return {
    kind: "class",
    name: className(tag),
    tagName: tag,
    customElement: true,
    attributes: [...names]
      .map((name) => ({ name, type: { text: attributeType(name, meta) } }))
      .toSorted(byName),
    events: (meta.events ?? []).map((name) => ({
      name,
      type: { text: "Event" },
    })),
    slots: slots.map((name) => ({ name })),
    cssParts: parts.map((name) => ({ name })),
  }
}

/** One module per entry point, each with the elements it defines. */
export function buildManifest(
  modules: Readonly<Record<string, ReadonlyMap<string, ElementClass>>>
): Manifest {
  return {
    schemaVersion: "2.1.0",
    readme: "",
    modules: Object.entries(modules)
      .toSorted(([a], [b]) => a.localeCompare(b))
      .map(([entry, elements]): ManifestModule => {
        const path = `src/${entry}.ts`
        const declarations = [...elements]
          .map(([tag, ctor]) => describeElement(tag, ctor))
          .toSorted((a, b) => a.tagName.localeCompare(b.tagName))
        return {
          kind: "javascript-module",
          path,
          declarations,
          exports: declarations.map((declaration) => ({
            kind: "custom-element-definition",
            name: declaration.tagName,
            declaration: { name: declaration.name, module: path },
          })),
        }
      }),
  }
}
