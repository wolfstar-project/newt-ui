import { css as litCss, html, nothing } from "lit"

import { define, oneOf, sheet } from "./base"
import { NewtFloatingElement } from "./floating"
import { hostCss } from "./static"

import css from "../../cli/registry/html/components/popover.css?raw"

const SIDES = ["bottom", "top"] as const
const ALIGNS = ["start", "center", "end"] as const

/**
 * `<newt-popover label="Notifications"><newt-button slot="trigger">…`; the
 * rest is the panel.
 */
export class NewtPopover extends NewtFloatingElement {
  static override styles = [
    hostCss("inline-block"),
    sheet(css),
    litCss`.newt-popover__content[hidden] { display: none; }`,
  ]
  static override properties = {
    ...NewtFloatingElement.properties,
    label: { type: String },
    side: { type: String, values: SIDES },
    align: { type: String, values: ALIGNS },
  }

  declare label: string | undefined
  declare side: string | undefined
  declare align: "start" | "center" | "end"

  override render() {
    const side = oneOf(SIDES, this.side)
    const align = oneOf(ALIGNS, this.align)
    return html`<div class="newt-popover" part="root">
      <slot name="trigger" @click=${() => this.toggle()}></slot>
      <div
        part="content"
        class="newt-popover__content${side === "top" ? " newt-popover__content--top" : ""}${
          align && align !== "start" ? ` newt-popover__content--${align}` : ""
        }"
        role="dialog"
        aria-label=${this.label ?? nothing}
        ?hidden=${!this.open}
      >
        <slot></slot>
      </div>
    </div>`
  }
}

define("newt-popover", NewtPopover)

declare global {
  interface HTMLElementTagNameMap {
    "newt-popover": NewtPopover
  }
}
