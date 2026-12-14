import { css as litCss, html } from "lit"

import { NewtElement, define, oneOf, part, sheet } from "./base"

import css from "../../cli/registry/html/components/modal.css?raw"

/**
 * The registry's `.newt-modal-overlay` is a fixed, centred flex box, and a
 * `<dialog>` brings UA styles of its own (border, padding, `max-width`, a
 * backdrop). The dialog becomes a transparent full-size frame for the overlay.
 */
export const dialogFrame = litCss`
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
  dialog:not([open]) { display: none; }
  dialog::backdrop { background: transparent; }
`

const FOCUSABLE = [
  "[autofocus]",
  "newt-button:not([disabled])",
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
 * The open and close behaviour of a native `<dialog>` in a shadow root, with
 * the registry's exit animation: what `modal` and `drawer` share. The browser
 * supplies the focus trap, `inert` outside, Escape and top-layer stacking.
 *
 * Events: `close`, once the dialog has left.
 */
export abstract class NewtDialogElement extends NewtElement {
  static override properties = {
    open: { type: Boolean, reflect: true },
    label: { type: String },
  }
  static events = ["close"]

  declare open: boolean
  declare label: string | undefined

  /** Selector of the node whose animation ends the close. */
  protected abstract readonly panelSelector: string

  #opener: Element | null = null
  #closing = false

  constructor() {
    super()
    this.open = false
    this.addEventListener("click", (event) => {
      const target = event.target
      if (
        target instanceof Element &&
        target.closest("[data-newt-modal-close], [data-newt-close]")
      )
        this.close()
    })
  }

  show() {
    this.open = true
  }
  close() {
    this.open = false
  }

  get #dialog() {
    return part(this.shadowRoot!, "dialog", HTMLDialogElement)
  }
  get #panel() {
    return part(this.shadowRoot!, this.panelSelector, HTMLElement)
  }

  protected override updated(changed: Map<PropertyKey, unknown>) {
    this.#syncName()
    if (!changed.has("open")) return
    if (this.open) this.#show()
    else this.#hide()
  }

  /** Escape fires `cancel`; route it through `close` so the exit plays. */
  protected onCancel = (event: Event) => {
    event.preventDefault()
    this.close()
  }

  protected onOverlayClick = (event: Event) => {
    if (event.target === event.currentTarget) this.close()
  }

  protected onTitleChange = () => {
    this.#syncName()
  }

  #setState(state: "open" | "closed") {
    for (const node of this.shadowRoot!.querySelectorAll<HTMLElement>(
      "[data-state]"
    ))
      node.dataset.state = state
  }

  #show() {
    this.#setState("open")
    const dialog = this.#dialog
    // Reopened while the exit animation was still playing: the dialog never
    // left, so cancel the exit instead of showing it twice.
    if (dialog.open) {
      this.#closing = false
      return
    }
    this.#opener = document.activeElement
    dialog.showModal()
    // The browser's own initial focus only looks at the dialog's shadow-tree
    // descendants, and the slotted controls are light DOM children of the host.
    // So move focus ourselves: the first control, else the panel.
    const first = this.querySelector(FOCUSABLE)
    const target = first?.shadowRoot?.querySelector("button") ?? first
    if (target instanceof HTMLElement) target.focus()
    else this.#panel.focus()
  }

  #hide() {
    const dialog = this.#dialog
    if (!dialog.open || this.#closing) return
    this.#closing = true
    this.#setState("closed")
    const panel = this.#panel
    const finish = (event?: Event) => {
      // Not our own panel's animation (it bubbled up), or reopened meanwhile.
      if (event && event.target !== panel) return
      if (!this.#closing) return
      this.#closing = false
      dialog.close()
      if (this.#opener instanceof HTMLElement) this.#opener.focus()
      this.#opener = null
      this.dispatchEvent(new Event("close"))
    }
    const animation = getComputedStyle(panel).animationName
    if (!animation || animation === "none") return finish()
    panel.addEventListener("animationend", finish, { once: true })
    panel.addEventListener("animationcancel", finish, { once: true })
  }

  /**
   * A title in the light DOM cannot be referenced by ID from a dialog in a
   * shadow root, so the name comes from the `label` attribute, else the slotted
   * title through `ariaLabelledByElements` where it exists, else its text.
   */
  #syncName() {
    const dialog = this.#dialog
    if (hasAriaRefs(dialog)) dialog.ariaLabelledByElements = null
    dialog.removeAttribute("aria-label")
    if (this.label) return dialog.setAttribute("aria-label", this.label)
    const title = this.querySelector(":scope > [slot=title]")
    if (!title) return
    const target: Element = dialog
    if (hasAriaRefs(target)) target.ariaLabelledByElements = [title]
    else dialog.setAttribute("aria-label", title.textContent?.trim() ?? "")
  }
}

/**
 * `<newt-modal open label="Delete channel" size="sm">`
 *
 * Slots: `title`, `description`, the default slot (body) and `footer`.
 */
export class NewtModal extends NewtDialogElement {
  static override styles = [sheet(css), dialogFrame]

  static override properties = {
    ...NewtDialogElement.properties,
    size: { type: String, reflect: true, values: SIZES },
  }

  declare size: string | undefined

  protected readonly panelSelector = ".newt-modal"

  override render() {
    const size = oneOf(SIZES, this.size) ?? "md"
    return html`<dialog part="dialog" @cancel=${this.onCancel}>
      <div
        class="newt-modal-overlay"
        part="overlay"
        data-state="closed"
        @click=${this.onOverlayClick}
      >
        <div
          class="newt-modal newt-modal--${size}"
          part="panel"
          tabindex="-1"
          data-state="closed"
        >
          <div class="newt-modal__header" part="header">
            <div class="newt-modal__title" part="title">
              <slot name="title" @slotchange=${this.onTitleChange}></slot>
            </div>
            <div class="newt-modal__description" part="description">
              <slot name="description"></slot>
            </div>
          </div>
          <div class="newt-modal__body" part="body"><slot></slot></div>
          <div class="newt-modal__footer" part="footer">
            <slot name="footer"></slot>
          </div>
        </div>
      </div>
    </dialog>`
  }
}

define("newt-modal", NewtModal)

declare global {
  interface HTMLElementTagNameMap {
    "newt-modal": NewtModal
  }
}
