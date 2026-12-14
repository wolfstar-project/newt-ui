import { unsafeCSS } from "lit"
import type { CSSResult, TemplateResult } from "lit"

import { NewtElement, define, sheet } from "./base"
import type { ExpressionItem } from "./expressions-data"

export interface Prop {
  type?: BooleanConstructor | NumberConstructor | StringConstructor
  attribute?: string
  /** The values of an enum attribute; the types packages read them. */
  values?: readonly string[]
  /** A string the element parses as a number itself; typed as `number`. */
  numeric?: boolean
}

type Value<P> = P extends { type: BooleanConstructor }
  ? boolean
  : P extends { type: NumberConstructor }
    ? number | undefined
    : string | undefined

export type Host<P> = NewtElement & {
  -readonly [K in keyof P]: Value<P[K]>
}

export interface StaticSpec<P> {
  /** The tag name, e.g. `newt-badge`. */
  tag: string
  /** The registry's component stylesheets, then any additions. */
  css: readonly string[]
  /** `display` of the host. Defaults to `contents`. */
  display?: string
  /** A role the host itself takes, for items of a list. */
  role?: string
  properties?: P
  events?: readonly string[]
  render: (element: Host<P>) => TemplateResult
}

/**
 * The host shows no box of its own by default: the node in the shadow root is
 * the registry's markup, so it lays out as a child of the host's parent.
 * `[hidden]` is restated because an author `display` beats the UA's.
 */
export const hostCss = (display: string): CSSResult =>
  unsafeCSS(
    `:host{display:${display}}:host([hidden]){display:none}[hidden]{display:none!important}*,*::before,*::after{box-sizing:border-box}`
  )

const isEmpty = (nodes: readonly Node[]) =>
  nodes.every(
    (node) =>
      node.nodeType === Node.COMMENT_NODE ||
      (node.nodeType === Node.TEXT_NODE && !node.textContent?.trim())
  )

/** Hides each `[data-slot]` wrapper whose slot has nothing assigned to it. */
export function syncSlots(root: ShadowRoot) {
  for (const wrapper of root.querySelectorAll("[data-slot]")) {
    const slot = wrapper.querySelector("slot")
    if (slot) wrapper.toggleAttribute("hidden", isEmpty(slot.assignedNodes()))
  }
}

/** `bem("newt-badge", "dot", false)` is `newt-badge newt-badge--dot`. */
export function bem(
  block: string,
  ...modifiers: (string | false | null | undefined)[]
) {
  return [
    block,
    ...modifiers
      .filter(Boolean)
      .map((modifier) => `${block}--${String(modifier)}`),
  ].join(" ")
}

/**
 * Rewrites selectors of a registry stylesheet that depend on siblings, which a
 * single node in a shadow root does not have, so that they ask the host.
 */
export function rewrite(
  css: string,
  replacements: readonly (readonly [string, string])[]
) {
  return replacements.reduce(
    (text, [from, to]) => text.replaceAll(from, to),
    css
  )
}

/**
 * The base of a presentational element: a registry component whose shadow tree
 * is a function of its attributes and slots.
 */
export class NewtStaticElement extends NewtElement {
  constructor() {
    super()
    this.addEventListener("newt-slotchange", () => this.#syncSlots())
  }

  override firstUpdated() {
    this.shadowRoot!.addEventListener("slotchange", () => this.#syncSlots())
  }

  protected override updated(_changed: Map<PropertyKey, unknown>) {
    this.#syncSlots()
  }

  #syncSlots() {
    if (this.shadowRoot) syncSlots(this.shadowRoot)
  }
}

/**
 * What `defineStatic` returns. Named, so the published declarations do not
 * have to spell out an anonymous class.
 */
export interface StaticElementClass<P> {
  new (): Host<P>
  readonly events: readonly string[]
}

/** Defines a presentational element from its attributes and its template. */
export function defineStatic<
  // oxlint-disable-next-line typescript/no-generated-empty-object-type -- no attributes
  const P extends Record<string, Prop> = Record<never, never>,
>(spec: StaticSpec<P>): StaticElementClass<P> {
  const entries: [string, Prop][] = Object.entries(spec.properties ?? {})

  class NewtStatic extends NewtStaticElement {
    static override styles = [
      hostCss(spec.display ?? "contents"),
      ...spec.css.map(sheet),
    ]
    static override properties = Object.fromEntries(
      entries.map(([name, prop]) => [name, { ...prop, reflect: true }])
    )
    static events = spec.events ?? []

    constructor() {
      super()
      Object.assign(
        this,
        Object.fromEntries(
          entries
            .filter(([, prop]) => prop.type === Boolean)
            .map(([name]) => [name, false])
        )
      )
      if (spec.role) this.attachInternals().role = spec.role
    }

    override render() {
      // SAFETY: the reactive properties of `P` are declared on this class.
      // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- built from `P`
      return spec.render(this as Host<P>)
    }
  }

  define(spec.tag, NewtStatic)
  // SAFETY: the reactive properties of `P` are declared on the class above.
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- built from `P`
  return NewtStatic as StaticElementClass<P>
}

/** What an element's event can carry in `detail`. */
/** What an event's detail may hold. */
export type DetailValue =
  | string
  | number
  | boolean
  | readonly string[]
  | ExpressionItem
  | null
  | undefined

export type Detail = Readonly<Record<string, DetailValue>>

/** Fires a bubbling, composed `CustomEvent`; `false` when it was cancelled. */
export function fire(element: Element, type: string, detail?: Detail) {
  return element.dispatchEvent(
    new CustomEvent(type, {
      detail,
      bubbles: true,
      composed: true,
      cancelable: true,
    })
  )
}
