import { html, nothing } from "lit"

import { define, oneOf } from "./base"
import { NewtFieldElement } from "./field"
import { bem } from "./static"

const TYPES = [
  "text",
  "email",
  "password",
  "search",
  "tel",
  "url",
  "date",
  "time",
] as const
const SIZES = ["sm"] as const

/**
 * `<newt-input label="Channel name" help="Lowercase" name="channel">`. The
 * slots `leading` and `trailing` sit inside the frame.
 */
export class NewtInput extends NewtFieldElement {
  static override properties = {
    ...NewtFieldElement.properties,
    type: { type: String, reflect: true, values: TYPES },
    size: { type: String, reflect: true, values: SIZES },
    autocomplete: { type: String },
    maxlength: { type: Number },
    pattern: { type: String },
  }

  declare type: string | undefined
  declare size: string | undefined
  declare autocomplete: AutoFill
  declare maxlength: number | undefined
  declare pattern: string | undefined

  override firstUpdated() {
    this.shadowRoot!.addEventListener("slotchange", () => this.#syncSlots())
    this.#syncSlots()
  }

  #syncSlots() {
    for (const wrapper of this.shadowRoot!.querySelectorAll("[data-slot]")) {
      const slot = wrapper.querySelector("slot")
      wrapper.toggleAttribute("hidden", !slot?.assignedNodes().length)
    }
  }

  override render() {
    return this.field(
      html`<div class="newt-input-group">
        <span class="newt-input-group__leading" data-slot hidden
          ><slot name="leading"></slot></span
        ><input
          id="control"
          part="control"
          class=${bem("newt-input", oneOf(SIZES, this.size))}
          type=${oneOf(TYPES, this.type) ?? "text"}
          .value=${this.value}
          placeholder=${this.placeholder || nothing}
          autocomplete=${this.autocomplete || nothing}
          maxlength=${this.maxlength ?? nothing}
          pattern=${this.pattern ?? nothing}
          aria-label=${this.label ? nothing : this.placeholder || this.name}
          aria-invalid=${this.error ? "true" : nothing}
          aria-describedby=${this.describedBy}
          ?disabled=${this.isDisabled}
          ?readonly=${this.readonly}
          ?required=${this.required}
          @input=${this.onInput}
          @change=${this.onChange}
          @keydown=${this.onEnter}
        /><span class="newt-input-group__trailing" data-slot hidden
          ><slot name="trailing"></slot
        ></span>
      </div>`
    )
  }
}

define("newt-input", NewtInput)

declare global {
  interface HTMLElementTagNameMap {
    "newt-input": NewtInput
  }
}
