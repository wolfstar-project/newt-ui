import { html, nothing } from "lit"

import { define } from "./base"
import { NewtFieldElement } from "./field"

/** `<newt-textarea label="About" rows="4" name="about">` */
export class NewtTextarea extends NewtFieldElement {
  static override properties = {
    ...NewtFieldElement.properties,
    rows: { type: Number },
    maxlength: { type: Number },
  }

  declare rows: number | undefined
  declare maxlength: number | undefined

  override render() {
    return this.field(
      html`<textarea
        id="control"
        part="control"
        class="newt-textarea"
        rows=${this.rows ?? 3}
        maxlength=${this.maxlength ?? nothing}
        .value=${this.value}
        placeholder=${this.placeholder || nothing}
        aria-label=${this.label ? nothing : this.placeholder || this.name}
        aria-invalid=${this.error ? "true" : nothing}
        aria-describedby=${this.describedBy}
        ?disabled=${this.isDisabled}
        ?readonly=${this.readonly}
        ?required=${this.required}
        @input=${this.onInput}
        @change=${this.onChange}
      ></textarea>`
    )
  }
}

define("newt-textarea", NewtTextarea)

declare global {
  interface HTMLElementTagNameMap {
    "newt-textarea": NewtTextarea
  }
}
