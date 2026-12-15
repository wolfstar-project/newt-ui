import { LitElement, unsafeCSS } from "lit"
import type { CSSResult } from "lit"

/** A registry stylesheet, imported as text, as a Lit `CSSResult`. */
export const sheet = (text: string): CSSResult => unsafeCSS(text)

/**
 * The base of every element: a Lit element whose shadow root adopts the
 * registry's own stylesheet. Lit reuses a Declarative Shadow DOM root; a
 * server-rendered page also needs `@lit-labs/ssr-client`'s hydration support.
 */
export class NewtElement extends LitElement {}

/**
 * The attributes of an element that is not a `LitElement`, for the generated
 * manifest and the types packages built from it. A Lit element needs none:
 * its `static properties` already say what each attribute holds.
 */
export interface ElementMeta {
  /** Attributes that hold a string. */
  readonly attributes?: readonly string[]
  /** Boolean attributes: present or absent. */
  readonly flags?: readonly string[]
}

/** Defines the element unless something already did; safe to import twice. */
export function define(name: string, ctor: CustomElementConstructor) {
  if (!customElements.get(name)) customElements.define(name, ctor)
}

/** Narrows a value to one of a fixed list, e.g. an attribute to its enum. */
export function oneOf<const T extends string>(
  list: readonly T[],
  value: string | null | undefined
): T | undefined {
  return list.find((item) => item === value)
}

/** The first match, or a thrown error: a missing part is a bug in `render()`. */
export function part<T extends Element>(
  root: ParentNode,
  selector: string,
  type: abstract new () => T
): T {
  const found = root.querySelector(selector)
  if (!(found instanceof type)) throw new Error(`newt: missing ${selector}`)
  return found
}
