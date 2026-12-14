import { css as litCss, html, nothing } from "lit"

import { define, sheet } from "./base"
import { NewtMenuElement } from "./menu"
import { hostCss } from "./static"

import context from "../../cli/registry/html/components/context-menu.css?raw"
import css from "../../cli/registry/html/components/dropdown.css?raw"

const fixed = litCss`
  .newt-context-menu { position: fixed; z-index: 50; }
  .newt-context-menu[hidden] { display: none; }
`

/**
 * Opens its `<newt-menu-item>`s where the `trigger` slot is right-clicked, or
 * on Shift+F10. Fires `select`.
 */
export class NewtContextMenu extends NewtMenuElement {
  static override styles = [
    hostCss("contents"),
    sheet(css),
    sheet(context),
    fixed,
  ]
  static override properties = {
    ...NewtMenuElement.properties,
    label: { type: String },
    x: { state: true },
    y: { state: true },
  }

  declare label: string | undefined
  declare x: number
  declare y: number

  constructor() {
    super()
    this.x = 0
    this.y = 0
    this.addEventListener("contextmenu", (event) => {
      const trigger = this.trigger
      if (!trigger || !event.composedPath().includes(trigger)) return
      event.preventDefault()
      const box = trigger.getBoundingClientRect()
      // A keyboard request has no pointer position.
      this.x = event.clientX || box.left
      this.y = event.clientY || box.bottom
      void this.openAt(0)
    })
  }

  override render() {
    return html`<slot name="trigger"></slot>
      <div
        part="menu"
        class="newt-context-menu"
        role="menu"
        aria-label=${this.label ?? nothing}
        style="left: ${this.x}px; top: ${this.y}px"
        ?hidden=${!this.open}
      >
        <slot></slot>
      </div>`
  }
}

define("newt-context-menu", NewtContextMenu)

declare global {
  interface HTMLElementTagNameMap {
    "newt-context-menu": NewtContextMenu
  }
}
