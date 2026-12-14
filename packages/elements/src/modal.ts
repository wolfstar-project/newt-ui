import { NewtElement, define, oneOf, part } from "./base"
import type { ElementMeta } from "./base"

import css from "../../cli/registry/html/components/modal.css?raw"

/**
 * The registry's `.newt-modal-overlay` is a fixed, centred flex box, and a
 * `<dialog>` brings UA styles of its own (border, padding, `max-width`, a
 * backdrop). The dialog becomes a transparent full-size frame for the overlay.
 */
const frame = `
dialog {
  box-sizing: border-box;
  inline-size: 100%;
  block-size: 100%;
  max-inline-size: none;
  max-block-size: none;
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  overflow: visible;
}
dialog::backdrop { background: transparent; }
`

const FOCUSABLE = [
  "[autofocus]",
  "button:not([disabled])",
  "a[href]",
  "input:not([disabled]):not([type=hidden])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[tabindex]:not([tabindex='-1'])",
].join(",")

const SIZES = ["sm", "md", "lg"] as const

/**
 * Element reflection for ARIA references. Not in every browser, and not yet in
 * `lib.dom`, so the property is declared here and checked before it is used.
 */
interface AriaRefs {
  ariaLabelledByElements: readonly Element[] | null
}
const hasAriaRefs = (el: Element): el is Element & AriaRefs =>
  "ariaLabelledByElements" in el

/**
 * `<newt-modal open label="Delete channel" size="sm">`
 *
 * Slots: `title`, `description`, the default slot (body) and `footer`. A native
 * `<dialog>` in the shadow root, opened with `showModal()`, supplies the focus
 * trap, `inert` outside, Escape and top-layer stacking that `modal.js` and
 * Radix each reimplement.
 *
 * Events: `close`, once the dialog has left.
 */
export class NewtModal extends NewtElement {
  protected readonly styles = [css, frame]
  static observedAttributes = ["open", "label", "size"]
  static meta: ElementMeta = {
    enums: { size: SIZES },
    flags: ["open"],
    events: ["close"],
  }

  #dialog!: HTMLDialogElement
  #overlay!: HTMLElement
  #panel!: HTMLElement
  #opener: Element | null = null
  #closing = false

  protected render() {
    this.root.innerHTML = `
      <dialog part="dialog">
        <div class="newt-modal-overlay" part="overlay">
          <div class="newt-modal newt-modal--md" part="panel" tabindex="-1">
            <div class="newt-modal__header" part="header">
              <div class="newt-modal__title" part="title"><slot name="title"></slot></div>
              <div class="newt-modal__description" part="description"><slot name="description"></slot></div>
            </div>
            <div class="newt-modal__body" part="body"><slot></slot></div>
            <div class="newt-modal__footer" part="footer"><slot name="footer"></slot></div>
          </div>
        </div>
      </dialog>`
  }

  protected override hydrate() {
    const root = this.root
    this.#dialog = part(root, "dialog", HTMLDialogElement)
    this.#overlay = part(root, ".newt-modal-overlay", HTMLElement)
    this.#panel = part(root, ".newt-modal", HTMLElement)

    // Escape fires `cancel` on a modal dialog; route it through our own close
    // so the exit animation plays.
    this.#dialog.addEventListener("cancel", (event) => {
      event.preventDefault()
      this.close()
    })
    this.#overlay.addEventListener("click", (event) => {
      if (event.target === this.#overlay) this.close()
    })
    this.addEventListener("click", (event) => {
      const target = event.target
      if (
        target instanceof Element &&
        target.closest("[data-newt-modal-close]")
      )
        this.close()
    })
    part(root, "slot[name=title]", HTMLSlotElement).addEventListener(
      "slotchange",
      () => this.#syncName()
    )

    this.#syncName()
    this.#syncSize()
    if (this.open) this.#show()
  }

  attributeChangedCallback(name: string) {
    if (!this.#dialog) return
    if (name === "open") {
      if (this.open) this.#show()
      else this.#hide()
    } else if (name === "size") this.#syncSize()
    else this.#syncName()
  }

  get open() {
    return this.hasAttribute("open")
  }
  set open(value: boolean) {
    this.toggleAttribute("open", value)
  }

  show() {
    this.open = true
  }
  close() {
    this.open = false
  }

  #show() {
    this.#overlay.dataset.state = this.#panel.dataset.state = "open"
    // Reopened while the exit animation was still playing: the dialog never
    // left, so cancel the exit instead of showing it twice.
    if (this.#dialog.open) {
      this.#closing = false
      return
    }
    this.#opener = document.activeElement
    this.#dialog.showModal()
    // The browser's own initial focus only looks at the dialog's shadow-tree
    // descendants, and the slotted controls are light DOM children of the host.
    // So move focus ourselves: the first control, else the panel.
    const first = this.querySelector(FOCUSABLE)
    if (first instanceof HTMLElement) first.focus()
    else this.#panel.focus()
  }

  #hide() {
    if (!this.#dialog.open || this.#closing) return
    this.#closing = true
    this.#overlay.dataset.state = this.#panel.dataset.state = "closed"
    const finish = (event?: Event) => {
      // Not our own panel's animation (it bubbled up), or reopened meanwhile.
      if (event && event.target !== this.#panel) return
      if (!this.#closing) return
      this.#closing = false
      this.#dialog.close()
      if (this.#opener instanceof HTMLElement) this.#opener.focus()
      this.#opener = null
      this.dispatchEvent(new Event("close"))
    }
    const name = getComputedStyle(this.#panel).animationName
    if (!name || name === "none") return finish()
    this.#panel.addEventListener("animationend", finish, { once: true })
    this.#panel.addEventListener("animationcancel", finish, { once: true })
  }

  #syncSize() {
    const size = oneOf(SIZES, this.getAttribute("size")) ?? "md"
    this.#panel.className = `newt-modal newt-modal--${size}`
  }

  /**
   * Radix and Reka point `aria-labelledby` at the title. Here the title is a
   * light DOM node and the dialog is in a shadow root: an ID reference cannot
   * cross that boundary, so the name comes from the `label` attribute, else
   * the slotted title through `ariaLabelledByElements` where it exists, else
   * the title's text.
   */
  #syncName() {
    const label = this.getAttribute("label")
    const dialog = this.#dialog
    if (hasAriaRefs(dialog)) dialog.ariaLabelledByElements = null
    dialog.removeAttribute("aria-label")
    if (label) return dialog.setAttribute("aria-label", label)
    const title = this.querySelector(":scope > [slot=title]")
    if (!title) return
    const target: Element = dialog
    if (hasAriaRefs(target)) {
      target.ariaLabelledByElements = [title]
    } else {
      dialog.setAttribute("aria-label", title.textContent?.trim() ?? "")
    }
  }
}

define("newt-modal", NewtModal)

declare global {
  interface HTMLElementTagNameMap {
    "newt-modal": NewtModal
  }
}
