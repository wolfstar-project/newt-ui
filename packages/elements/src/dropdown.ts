import { css as litCss, html, nothing } from "lit"

import { define, sheet } from "./base"
import { NewtMenuElement } from "./menu"
import { hostCss } from "./static"

import css from "../../cli/registry/html/components/dropdown.css?raw"

export const menuPanel = litCss`
  :host { position: relative; }
  .newt-dropdown {
    position: absolute;
    inset-block-start: calc(100% + 4px);
    inset-inline-start: 0;
    z-index: 50;
  }
  .newt-dropdown[hidden] { display: none; }
`

/**
 * `<newt-dropdown><newt-button slot="trigger">Actions</newt-button>
 * <newt-menu-item value="pin">Pin</newt-menu-item></newt-dropdown>`. Fires
 * `select` with the value.
 */
export class NewtDropdown extends NewtMenuElement {
  static override styles = [hostCss("inline-block"), sheet(css), menuPanel]
  static override properties = {
    ...NewtMenuElement.properties,
    label: { type: String },
  }

  declare label: string | undefined

  override render() {
    return html`<slot
        name="trigger"
        @click=${() => (this.open ? this.hide() : void this.openAt(0))}
        @slotchange=${() => this.trigger?.setAttribute("aria-haspopup", "menu")}
      ></slot>
      <div
        part="menu"
        class="newt-dropdown"
        role="menu"
        aria-label=${this.label ?? nothing}
        ?hidden=${!this.open}
      >
        <slot></slot>
      </div>`
  }
}

define("newt-dropdown", NewtDropdown)

declare global {
  interface HTMLElementTagNameMap {
    "newt-dropdown": NewtDropdown
  }
}
