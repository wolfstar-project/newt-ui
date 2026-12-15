import { html } from "lit"

import { define, sheet } from "./base"
import { NewtFormElement, emitInput, missing } from "./form"
import { hostCss } from "./static"

import css from "../../cli/registry/html/components/number-input.css?raw"

/** `<newt-number-input label="Slowmode" min="0" max="120" step="5" value="15">` */
export class NewtNumberInput extends NewtFormElement {
  static override shadowRootOptions = {
    ...NewtFormElement.shadowRootOptions,
    delegatesFocus: true,
  }
  static override styles = [hostCss("inline-block"), sheet(css)]
  static override properties = {
    ...NewtFormElement.properties,
    value: { type: String },
    min: { type: Number },
    max: { type: Number },
    step: { type: Number },
    label: { type: String },
  }
  static events = ["input", "change"]

  declare value: string
  declare min: number | undefined
  declare max: number | undefined
  declare step: number
  declare label: string

  constructor() {
    super()
    this.value = ""
    this.step = 1
    this.label = ""
  }

  protected override formValue() {
    return this.value
  }

  protected override validate() {
    if (this.required && this.value === "") return missing("Enter a number.")
    const value = Number(this.value)
    if (this.value !== "" && this.min !== undefined && value < this.min)
      return {
        flags: { rangeUnderflow: true },
        message: `Must be at least ${this.min}.`,
      }
    if (this.value !== "" && this.max !== undefined && value > this.max)
      return {
        flags: { rangeOverflow: true },
        message: `Must be at most ${this.max}.`,
      }
    return undefined
  }

  override formResetCallback() {
    this.value = this.getAttribute("value") ?? ""
  }

  /** Moves by `step`, within the bounds; an empty field starts at `min`. */
  stepBy(direction: 1 | -1) {
    const next =
      this.value === ""
        ? (this.min ?? 0)
        : Number(this.value) + direction * (this.step || 1)
    const bounded = Math.min(
      this.max ?? Number.POSITIVE_INFINITY,
      Math.max(this.min ?? Number.NEGATIVE_INFINITY, next)
    )
    // Rounds away binary noise: 0.1 + 0.2.
    this.value = String(Number(bounded.toFixed(10)))
    emitInput(this)
  }

  #button(direction: 1 | -1, label: string, glyph: string) {
    const bound = direction === 1 ? this.max : this.min
    const at =
      bound !== undefined &&
      this.value !== "" &&
      (direction === 1
        ? Number(this.value) >= bound
        : Number(this.value) <= bound)
    return html`<button
      class="newt-number__step"
      type="button"
      aria-label=${label}
      ?disabled=${this.isDisabled || at}
      @click=${() => this.stepBy(direction)}
    >
      <span aria-hidden="true">${glyph}</span>
    </button>`
  }

  override render() {
    return html`<div part="number" class="newt-number">
      ${this.#button(-1, "Decrease", "−")}<input
        part="control"
        class="newt-number__input"
        type="number"
        inputmode="numeric"
        min=${this.min ?? ""}
        max=${this.max ?? ""}
        step=${this.step}
        .value=${this.value}
        aria-label=${this.label || this.name}
        ?disabled=${this.isDisabled}
        @input=${(event: Event) => {
          if (event.target instanceof HTMLInputElement)
            this.value = event.target.value
        }}
        @change=${() => this.dispatchEvent(new Event("change", { bubbles: true }))}
      />${this.#button(1, "Increase", "+")}
    </div>`
  }
}

define("newt-number-input", NewtNumberInput)

declare global {
  interface HTMLElementTagNameMap {
    "newt-number-input": NewtNumberInput
  }
}
