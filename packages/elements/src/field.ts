import { css as litCss, html, nothing } from "lit"
import type { TemplateResult } from "lit"

import { sheet } from "./base"
import { NewtFormElement, emitInput, missing } from "./form"
import type { Invalid } from "./form"
import { hostCss } from "./static"

import css from "../../cli/registry/html/components/form-fields.css?raw"

export const fieldStyles = [
  hostCss("block"),
  sheet(css),
  litCss`.newt-field { margin: 0; }`,
]

/**
 * A control with its label, help and error in one shadow root, so that
 * `for`, `aria-describedby` and the control stay in one tree.
 */
export abstract class NewtFieldElement extends NewtFormElement {
  static override shadowRootOptions = {
    ...NewtFormElement.shadowRootOptions,
    delegatesFocus: true,
  }
  static override styles = fieldStyles
  static override properties = {
    ...NewtFormElement.properties,
    value: { type: String },
    label: { type: String },
    help: { type: String },
    error: { type: String },
    placeholder: { type: String },
    readonly: { type: Boolean, reflect: true },
  }
  static events = ["input", "change"]

  declare value: string
  declare label: string
  declare help: string
  declare error: string
  declare placeholder: string
  declare readonly: boolean

  constructor() {
    super()
    this.value = ""
    this.label = ""
    this.help = ""
    this.error = ""
    this.placeholder = ""
    this.readonly = false
  }

  protected override formValue(): string | null {
    return this.value
  }

  protected override validate(): Invalid | undefined {
    if (this.error) return { flags: { customError: true }, message: this.error }
    return this.required && !this.value
      ? missing("Fill out this field.")
      : undefined
  }

  override formResetCallback() {
    this.value = this.getAttribute("value") ?? ""
  }

  override formStateRestoreCallback(state: string | File | FormData | null) {
    if (state === null || state instanceof File || state instanceof FormData)
      return
    this.value = state
  }

  protected onInput = (event: Event) => {
    const control = event.target
    if (
      control instanceof HTMLInputElement ||
      control instanceof HTMLTextAreaElement ||
      control instanceof HTMLSelectElement
    )
      this.value = control.value
  }

  /** `change` does not leave a shadow root; say it again from the host. */
  protected onChange = () => {
    this.dispatchEvent(new Event("change", { bubbles: true }))
  }

  protected get describedBy() {
    return this.error || this.help ? "help" : nothing
  }

  protected field(control: TemplateResult) {
    return html`<div
      part="field"
      class="newt-field"
      ?data-invalid=${Boolean(this.error)}
    >
      ${
        this.label
          ? html`<label part="label" class="newt-label" for="control"
              >${this.label}</label
            >`
          : nothing
      }
      ${control}
      ${
        this.error
          ? html`<span
              id="help"
              part="error"
              class="newt-help newt-field__help--error"
              role="alert"
              >${this.error}</span
            >`
          : this.help
            ? html`<span id="help" part="help" class="newt-help"
                >${this.help}</span
              >`
            : nothing
      }
    </div>`
  }

  /** Enter in a single-line control submits its form, as a native one does. */
  protected onEnter = (event: KeyboardEvent) => {
    if (event.key === "Enter" && !event.isComposing) this.form?.requestSubmit()
  }
}

export { emitInput }
