import { html, nothing } from "lit"

import { define, sheet } from "./base"
import { NewtFieldElement, fieldStyles } from "./field"
import { fire } from "./static"

import button from "../../cli/registry/html/components/button.css?raw"
import css from "../../cli/registry/html/components/token-field.css?raw"

/**
 * A secret with Reveal and Copy. The value is masked until revealed. Fires
 * `copy-token` after copying.
 */
export class NewtTokenField extends NewtFieldElement {
  static override styles = [...fieldStyles, sheet(button), sheet(css)]
  static override properties = {
    ...NewtFieldElement.properties,
    revealed: { type: Boolean },
    copied: { state: true },
  }
  static override events = ["input", "change", "copy-token"]

  declare revealed: boolean
  declare copied: boolean

  constructor() {
    super()
    this.revealed = false
    this.copied = false
  }

  async copy() {
    await navigator.clipboard.writeText(this.value)
    this.copied = true
    fire(this, "copy-token")
    setTimeout(() => (this.copied = false), 1500)
  }

  override render() {
    return this.field(
      html`<div class="newt-token-field">
        <input
          id="control"
          part="control"
          class="newt-input"
          type=${this.revealed ? "text" : "password"}
          autocomplete="off"
          .value=${this.value}
          aria-label=${this.label ? nothing : this.name || "Token"}
          aria-describedby=${this.describedBy}
          ?readonly=${this.readonly}
          ?disabled=${this.isDisabled}
          @input=${this.onInput}
          @change=${this.onChange}
        />
        <button
          type="button"
          class="newt-btn newt-btn--secondary"
          aria-pressed=${String(this.revealed)}
          @click=${() => (this.revealed = !this.revealed)}
        >
          ${this.revealed ? "Hide" : "Reveal"}
        </button>
        <button
          type="button"
          class="newt-btn newt-btn--secondary"
          @click=${() => void this.copy()}
        >
          ${this.copied ? "Copied" : "Copy"}
        </button>
      </div>`
    )
  }
}

define("newt-token-field", NewtTokenField)

declare global {
  interface HTMLElementTagNameMap {
    "newt-token-field": NewtTokenField
  }
}
