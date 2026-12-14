import { NewtElement, define, oneOf, part } from "./base"
import type { ElementMeta } from "./base"

/**
 * The host shows no box of its own: the element inside the shadow root is the
 * registry's markup, so it lays out as if it were a child of the host's parent.
 * `[hidden]` has to be restated because an author `display` beats the UA's.
 */
const hostCss = (display: string) =>
  `:host{display:${display}}:host([hidden]){display:none}[hidden]{display:none!important}`

export interface StaticSpec {
  /** The tag name, e.g. `newt-badge`. */
  tag: string
  /** The registry's component stylesheet, then any `::slotted()` additions. */
  css: readonly string[]
  /** The registry's root class; the shadow tree contains one node with it. */
  rootClass: string
  /** The shadow tree. Named slots wrapped in `data-slot` hide when empty. */
  template: string
  /** `display` of the host. Defaults to `contents`. */
  display?: string
  /** Attributes that pick one modifier: `tone="brand"` adds `--brand`. */
  enums?: Readonly<Record<string, readonly string[]>>
  /** Attributes that switch a modifier on: `dot` adds `--dot`. */
  flags?: readonly string[]
  /** Other attributes `apply` reads. */
  attributes?: readonly string[]
  /** What the `attributes` hold, for the generated types; `enums` and `flags` are added. */
  meta?: Pick<ElementMeta, "enums" | "numbers">
  /** Runs after the modifier classes are set, and again on every change. */
  apply?: (host: HTMLElement, node: HTMLElement, root: ShadowRoot) => void
}

const isEmpty = (nodes: readonly Node[]) =>
  nodes.every(
    (node) => node.nodeType === Node.TEXT_NODE && !node.textContent?.trim()
  )

/** Hides each `[data-slot]` wrapper whose slot has nothing assigned to it. */
function syncSlots(root: ShadowRoot) {
  for (const wrapper of root.querySelectorAll("[data-slot]")) {
    const slot = wrapper.querySelector("slot")
    if (slot) wrapper.toggleAttribute("hidden", isEmpty(slot.assignedNodes()))
  }
}

/**
 * Defines an element whose shadow tree is one registry component with no
 * behaviour: a root node, modifier classes taken from attributes, and slots.
 * Returns the class so tests and subclasses can reach it.
 */
export function defineStatic(spec: StaticSpec) {
  const enums = Object.entries(spec.enums ?? {})
  const flags = spec.flags ?? []

  class NewtStatic extends NewtElement {
    protected readonly styles = [
      hostCss(spec.display ?? "contents"),
      ...spec.css,
    ]
    static observedAttributes = [
      ...enums.map(([name]) => name),
      ...flags,
      ...(spec.attributes ?? []),
    ]
    static meta: ElementMeta = {
      enums: { ...spec.enums, ...spec.meta?.enums },
      flags: spec.flags,
      numbers: spec.meta?.numbers,
    }

    #node?: HTMLElement

    protected render() {
      this.root.innerHTML = spec.template
    }

    protected override hydrate() {
      this.#node = part(this.root, `.${spec.rootClass}`, HTMLElement)
      this.root.addEventListener("slotchange", () => syncSlots(this.root))
      syncSlots(this.root)
      this.#sync()
    }

    attributeChangedCallback() {
      if (this.#node) this.#sync()
    }

    #sync() {
      const node = this.#node
      if (!node) return
      const modifiers = enums.map(([name, values]) =>
        oneOf(values, this.getAttribute(name))
      )
      node.className = [
        spec.rootClass,
        ...modifiers.map((value) => value && `${spec.rootClass}--${value}`),
        ...flags.map(
          (flag) => this.hasAttribute(flag) && `${spec.rootClass}--${flag}`
        ),
      ]
        .filter(Boolean)
        .join(" ")
      spec.apply?.(this, node, this.root)
    }
  }

  define(spec.tag, NewtStatic)
  return NewtStatic
}
