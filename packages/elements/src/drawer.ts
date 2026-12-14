import { css as litCss, html, nothing } from "lit"

import { define, oneOf, sheet } from "./base"
import { NewtDialogElement } from "./modal"

import css from "../../cli/registry/html/components/drawer.css?raw"

const SIDES = ["end", "start", "bottom"] as const

/**
 * `<newt-drawer open side="end" heading="Member details">` with the body as
 * content and a `footer` slot. A native modal `<dialog>`.
 */
export class NewtDrawer extends NewtDialogElement {
  static override styles = [
    sheet(css),
    litCss`
      *, *::before, *::after { box-sizing: border-box; }dialog:not([open]) { display: none; }`,
  ]
  static override properties = {
    ...NewtDialogElement.properties,
    side: { type: String, reflect: true, values: SIDES },
    heading: { type: String },
  }

  declare side: string | undefined
  declare heading: string | undefined

  protected readonly panelSelector = "dialog"

  override render() {
    const side = oneOf(SIDES, this.side) ?? "end"
    return html`<dialog
      part="dialog"
      class="newt-drawer${side === "end" ? "" : ` newt-drawer--${side}`}"
      data-state="closed"
      @cancel=${this.onCancel}
      @click=${this.onOverlayClick}
    >
      <header class="newt-drawer__header" part="header">
        <h2 class="newt-drawer__title">
          <slot name="title" @slotchange=${this.onTitleChange}
            >${this.heading ?? nothing}</slot
          >
        </h2>
        <button
          class="newt-drawer__close"
          type="button"
          aria-label="Close"
          @click=${() => this.close()}
        >
          ×
        </button>
      </header>
      <div class="newt-drawer__body" part="body"><slot></slot></div>
      <footer class="newt-drawer__footer" part="footer">
        <slot name="footer"></slot>
      </footer>
    </dialog>`
  }

  protected override updated(changed: Map<PropertyKey, unknown>) {
    super.updated(changed)
    const dialog = this.shadowRoot!.querySelector("dialog")
    if (this.heading && !this.label)
      dialog?.setAttribute("aria-label", this.heading)
  }
}

define("newt-drawer", NewtDrawer)

declare global {
  interface HTMLElementTagNameMap {
    "newt-drawer": NewtDrawer
  }
}
