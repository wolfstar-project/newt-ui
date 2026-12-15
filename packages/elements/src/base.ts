/**
 * The base of every element, and the only file the elements share. The CLI
 * copies it next to the first element a project adds, so a project owns it
 * like any other component. There is no framework and no runtime dependency:
 * the element builds its markup in light DOM, from the registry's own
 * `.newt-*` classes, so the project's stylesheet, utility classes and DevTools
 * reach every node.
 */

let counter = 0

/** A page-unique id. Light DOM ids share one namespace, unlike a shadow root. */
export function uid(prefix: string): string {
  counter += 1
  return `${prefix}-${counter}`
}

export abstract class NewtElement extends HTMLElement {
  #built = false

  /**
   * Builds the markup, once, the first time the element connects. Markup a
   * server or the author already wrote is adopted, not duplicated.
   */
  protected abstract build(): void

  /** Runs on every connect, after `build()`. Add listeners here. */
  protected connected(): void {}

  /** Runs on every disconnect. Remove what `connected()` added. */
  protected disconnected(): void {}

  connectedCallback() {
    if (!this.#built) {
      this.#built = true
      this.build()
    }
    this.connected()
  }

  disconnectedCallback() {
    this.disconnected()
  }
}

/** Defines the element unless something already did; safe to import twice. */
export function define(name: string, ctor: CustomElementConstructor) {
  if (!customElements.get(name)) customElements.define(name, ctor)
}

/** Narrows a value to one of a fixed list, e.g. an attribute to its enum. */
export function oneOf<const T extends string>(
  list: readonly T[],
  value: string | null
): T | undefined {
  return list.find((item) => item === value)
}

/** The first match, or a thrown error: a missing part is a bug in `build()`. */
export function part<T extends Element>(
  root: ParentNode,
  selector: string,
  type: abstract new () => T
): T {
  const found = root.querySelector(selector)
  if (!(found instanceof type)) throw new Error(`newt: missing ${selector}`)
  return found
}

/**
 * Sets the `block--modifier` classes of an element and leaves every other
 * class alone, so classes the author or a utility framework added survive.
 */
export function setModifiers(
  el: Element,
  block: string,
  modifiers: readonly (string | false | undefined)[]
) {
  // oxlint-disable-next-line unicorn/no-useless-spread -- the list is live and is edited in the loop
  for (const name of [...el.classList]) {
    if (name.startsWith(`${block}--`)) el.classList.remove(name)
  }
  el.classList.add(block)
  for (const modifier of modifiers) {
    if (modifier) el.classList.add(`${block}--${modifier}`)
  }
}
