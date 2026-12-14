import { LitElement } from "lit"
import type { PropertyDeclaration } from "lit"

import type { ElementMeta } from "../base"

/**
 * The part of the Custom Elements Manifest (schema 2.1.0) that the types
 * packages read. `@custom-elements-manifest/analyzer` cannot produce it here:
 * it reads classes, and `defineStatic` makes them at runtime. So the manifest
 * comes from the elements themselves, loaded in a DOM and asked what they
 * declare (`static properties`, `static events`, or `static meta` for the
 * data-only elements) and what they render.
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

/** A Lit property declaration, with what `defineStatic` adds to it. */
type Declaration = PropertyDeclaration & {
  values?: readonly string[]
  numeric?: boolean
}

/** An element class as `customElements.define` receives it. */
export type ElementClass = CustomElementConstructor & {
  elementProperties?: ReadonlyMap<PropertyKey, Declaration>
  events?: readonly string[]
  meta?: ElementMeta
}

interface Attribute {
  name: string
  type: { text: string }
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

/** What an attribute holds, from its property declaration. */
function propertyType(declaration: Declaration) {
  if (declaration.values) return union(declaration.values)
  if (declaration.type === Boolean) return "boolean"
  const numeric = declaration.type === Number || declaration.numeric
  return numeric ? "number" : "string"
}

/** The attributes a class declares. */
function attributesOf(ctor: ElementClass): Attribute[] {
  const found = new Map<string, string>()
  for (const [key, declaration] of ctor.elementProperties ?? []) {
    if (declaration.state || declaration.attribute === false) continue
    const { attribute } = declaration
    const name =
      attribute === undefined || attribute === true
        ? String(key).toLowerCase()
        : attribute
    // `data-*` attributes are the elements talking to each other.
    if (!name.startsWith("data-")) found.set(name, propertyType(declaration))
  }
  for (const name of ctor.meta?.attributes ?? []) found.set(name, "string")
  for (const name of ctor.meta?.flags ?? []) found.set(name, "boolean")
  return [...found]
    .map(([name, text]) => ({ name, type: { text } }))
    .toSorted(byName)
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
export async function describeElement(
  tag: string,
  ctor: ElementClass
): Promise<ManifestElement> {
  const element = document.createElement(tag)
  document.body.append(element)
  if (element instanceof LitElement) await element.updateComplete
  const { slots, parts } = shadowOf(element)
  element.remove()
  return {
    kind: "class",
    name: className(tag),
    tagName: tag,
    customElement: true,
    attributes: attributesOf(ctor),
    events: (ctor.events ?? []).map((name) => ({
      name,
      type: { text: "Event" },
    })),
    slots: slots.map((name) => ({ name })),
    cssParts: parts.map((name) => ({ name })),
  }
}

/** One module per entry point, each with the elements it exports. */
export async function buildManifest(
  modules: Readonly<Record<string, ReadonlyMap<string, ElementClass>>>
): Promise<Manifest> {
  const built: ManifestModule[] = []
  for (const [entry, elements] of Object.entries(modules).toSorted(([a], [b]) =>
    a.localeCompare(b)
  )) {
    const path = `src/${entry}.ts`
    const declarations: ManifestElement[] = []
    for (const [tag, ctor] of [...elements].toSorted(([a], [b]) =>
      a.localeCompare(b)
    )) {
      // oxlint-disable-next-line eslint/no-await-in-loop -- one element in the DOM at a time
      declarations.push(await describeElement(tag, ctor))
    }
    built.push({
      kind: "javascript-module",
      path,
      declarations,
      exports: declarations.map((declaration) => ({
        kind: "custom-element-definition",
        name: declaration.tagName,
        declaration: { name: declaration.name, module: path },
      })),
    })
  }
  return { schemaVersion: "2.1.0", readme: "", modules: built }
}
