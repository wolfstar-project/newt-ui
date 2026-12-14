import type { Manifest, ManifestElement } from "./manifest"

/**
 * One generator per framework, all reading the manifest and nothing else. The
 * output has no runtime code: a `declare module` that tells the framework's
 * type checker which tags exist and what they take.
 */

const BANNER = `// Generated from \`packages/elements/custom-elements.json\` by
// \`pnpm --filter @newtui/elements gen\`. Do not edit.`

const key = (name: string) =>
  /^[a-z_$][\w$]*$/i.test(name) ? name : `"${name}"`

const elementsOf = (manifest: Manifest) =>
  manifest.modules
    .flatMap((module) => module.declarations)
    .toSorted((a, b) => a.tagName.localeCompare(b.tagName))

/** `onCopyToken` for `copy-token`: how Vue spells a listener. */
const vueListener = (event: string) =>
  `on${event
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join("")}`

function attributeLines(element: ManifestElement) {
  return element.attributes.map(
    (attribute) => `${key(attribute.name)}?: ${attribute.type.text}`
  )
}

/** An object type literal, one member per line. */
const literal = (members: readonly string[], indent: string) =>
  members.length === 0
    ? "{}"
    : `{\n${members.map((member) => `${indent}  ${member}`).join("\n")}\n${indent}}`

/**
 * React reads attributes as props on a custom element. Its event props are not
 * typed here: React 19 attaches `on*` props of a custom element as listeners
 * under the exact name after `on`, which is not the type's to decide, so the
 * element's events go through `ref` and `addEventListener`.
 */
export function reactTypes(manifest: Manifest) {
  const members = elementsOf(manifest).map(
    (element) =>
      `      "${element.tagName}": NewtProps<${literal(attributeLines(element), "      ")}>`
  )
  return `${BANNER}

import type { DetailedHTMLProps, HTMLAttributes } from "react"

type NewtProps<Own extends object> = Omit<
  DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement>,
  keyof Own
> &
  Own

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
${members.join("\n")}
    }
  }
}
`
}

/**
 * Vue resolves `<newt-button>` to `NewtButton`, so `GlobalComponents` is keyed
 * by the class name. The constructor type carries `$props`, which is all the
 * template checker reads.
 */
export function vueTypes(manifest: Manifest) {
  const members = elementsOf(manifest).map((element) => {
    const own = [
      ...attributeLines(element),
      ...element.events.map(
        (event) => `${vueListener(event.name)}?: (event: Event) => void`
      ),
    ]
    return `    ${element.name}: NewtProps<${literal(own, "    ")}>`
  })
  return `${BANNER}

import type { HTMLAttributes } from "vue"

type NewtProps<Own extends object> = new () => {
  $props: Omit<HTMLAttributes, keyof Own> & Own
}

declare module "vue" {
  interface GlobalComponents {
${members.join("\n")}
  }
}
`
}

/** Svelte takes a tag's attributes and its `on*` event attributes. */
export function svelteTypes(manifest: Manifest) {
  const members = elementsOf(manifest).map((element) => {
    const own = [
      ...attributeLines(element),
      ...element.events.map(
        (event) => `${key(`on${event.name}`)}?: (event: Event) => void`
      ),
    ]
    return `    "${element.tagName}": NewtProps<${literal(own, "    ")}>`
  })
  return `${BANNER}

import type { HTMLAttributes } from "svelte/elements"

type NewtProps<Own extends object> = Omit<HTMLAttributes<HTMLElement>, keyof Own> &
  Own

declare module "svelte/elements" {
  interface SvelteHTMLElements {
${members.join("\n")}
  }
}
`
}
