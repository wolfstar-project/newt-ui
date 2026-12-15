import { html } from "lit"

import { define, sheet } from "./base"
import { NewtCheckableElement } from "./checkable"
import { hostCss } from "./static"

import css from "../../cli/registry/html/components/form-fields.css?raw"

/** `<newt-switch name="dnd" label="Do not disturb" checked>` */
export class NewtSwitch extends NewtCheckableElement {
  static override styles = [hostCss("inline-flex"), sheet(css)]

  override render() {
    return html`<label part="switch" class="newt-switch">
      <input
        part="control"
        class="newt-switch__input"
        type="checkbox"
        role="switch"
        aria-label=${this.label || this.name}
        .checked=${this.checked}
        ?disabled=${this.isDisabled}
        @change=${this.onToggle}
      />
      <span class="newt-switch__thumb"></span>
    </label>`
  }
}

define("newt-switch", NewtSwitch)

declare global {
  interface HTMLElementTagNameMap {
    "newt-switch": NewtSwitch
  }
}
