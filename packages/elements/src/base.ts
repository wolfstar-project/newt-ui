/**
 * The spike's base class: no framework, a shadow root, constructable
 * stylesheets and one render hook. Everything an element needs beyond that is
 * written in the element itself, so the cost of each choice stays visible.
 */

const sheets = new Map<string, CSSStyleSheet>()

/** One `CSSStyleSheet` per source string, shared by every shadow root. */
function sheetFor(css: string): CSSStyleSheet {
  let sheet = sheets.get(css)
  if (!sheet) {
    sheet = new CSSStyleSheet()
    sheet.replaceSync(css)
    sheets.set(css, sheet)
  }
  return sheet
}

/**
 * Adopts the stylesheets, or, where constructable stylesheets do not exist,
 * appends one `<style>` each. The CSS is the same either way.
 */
export function adoptStyles(root: ShadowRoot, styles: readonly string[]) {
  if (
    "CSSStyleSheet" in globalThis &&
    "replaceSync" in CSSStyleSheet.prototype &&
    "adoptedStyleSheets" in root
  ) {
    root.adoptedStyleSheets = styles.map(sheetFor)
    return
  }
  for (const css of styles) {
    const style = document.createElement("style")
    style.textContent = css
    root.append(style)
  }
}

/**
 * What an element's attributes and events mean, for the generated manifest and
 * the types packages built from it. `observedAttributes` lists the names; this
 * says what each one holds. An attribute in none of the lists is a string.
 */
export interface ElementMeta {
  /** Attributes that take one of a fixed list of values. */
  readonly enums?: Readonly<Record<string, readonly string[]>>
  /** Attributes the element reads on demand: not observed, but still its API. */
  readonly attributes?: readonly string[]
  /** Boolean attributes: present or absent. */
  readonly flags?: readonly string[]
  /** Attributes that hold a number. */
  readonly numbers?: readonly string[]
  /** Events the element dispatches, besides the ones every element has. */
  readonly events?: readonly string[]
}

export abstract class NewtElement extends HTMLElement {
  /** Stylesheet sources, adopted into every instance's shadow root. */
  protected abstract readonly styles: readonly string[]

  #rendered = false

  /**
   * Reuses a shadow root the parser already attached (Declarative Shadow DOM),
   * so a server-rendered element is upgraded in place instead of throwing.
   */
  protected readonly root: ShadowRoot =
    this.shadowRoot ?? this.attachShadow({ mode: "open" })

  /** Builds the shadow tree, once, the first time the element connects. */
  protected abstract render(): void

  connectedCallback() {
    if (this.#rendered) return
    this.#rendered = true
    // A Declarative Shadow DOM root arrives with its markup and no adopted
    // sheets: adopt them, but leave the markup alone. Styles go in after
    // `render()`, which replaces the root's content, so that the `<style>`
    // fallback of `adoptStyles` survives it.
    if (this.root.childElementCount === 0) this.render()
    adoptStyles(this.root, this.styles)
    this.hydrate()
  }

  /** Runs after `render()`, or in place of it for a server-rendered root. */
  protected hydrate(): void {}
}

/** Defines the element unless something already did; safe to import twice. */
export function define(name: string, ctor: CustomElementConstructor) {
  if (!customElements.get(name)) customElements.define(name, ctor)
}

/** Reads a boolean attribute. */
export const flag = (el: Element, name: string) => el.hasAttribute(name)

/** Sets or removes a boolean attribute. */
export function setFlag(el: Element, name: string, on: boolean) {
  el.toggleAttribute(name, on)
}

/** Narrows a value to one of a fixed list, e.g. an attribute to its enum. */
export function oneOf<const T extends string>(
  list: readonly T[],
  value: string | null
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
