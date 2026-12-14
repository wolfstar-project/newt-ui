import { html, nothing } from "lit"

import { define, sheet } from "./base"
import { NewtFormElement, emitInput, missing } from "./form"
import { fire, hostCss } from "./static"

import css from "../../cli/registry/html/components/pin-input.css?raw"

/**
 * `<newt-pin-input length="6" label="Verification code" name="code">`. Digits
 * only unless `alphanumeric`. Fires `complete` when every cell is filled.
 */
export class NewtPinInput extends NewtFormElement {
  static override shadowRootOptions = {
    ...NewtFormElement.shadowRootOptions,
    delegatesFocus: true,
  }
  static override styles = [hostCss("inline-block"), sheet(css)]
  static override properties = {
    ...NewtFormElement.properties,
    value: { type: String },
    length: { type: Number },
    label: { type: String },
    alphanumeric: { type: Boolean },
  }
  static events = ["input", "change", "complete"]

  declare value: string
  declare length: number
  declare label: string
  declare alphanumeric: boolean

  constructor() {
    super()
    this.value = ""
    this.length = 6
    this.label = ""
    this.alphanumeric = false
  }

  protected override formValue() {
    return this.value
  }

  protected override validate() {
    return this.required && this.value.length < this.length
      ? missing("Enter the whole code.")
      : undefined
  }

  override formResetCallback() {
    this.value = this.getAttribute("value") ?? ""
  }

  #accept(text: string) {
    return text.replace(this.alphanumeric ? /[^a-z0-9]/gi : /\D/g, "")
  }

  get #cells() {
    return [...this.shadowRoot!.querySelectorAll("input")]
  }

  async #commit(next: string, focus: number) {
    this.value = next.slice(0, this.length)
    await this.updateComplete
    const cell = this.#cells[Math.max(0, Math.min(this.length - 1, focus))]
    cell?.focus()
    cell?.select()
    emitInput(this)
    if (this.value.length === this.length)
      fire(this, "complete", { value: this.value })
  }

  /** Writes `chars` from `index`, never leaving a gap. */
  #fill(index: number, chars: string) {
    const start = Math.min(index, this.value.length)
    const next =
      this.value.slice(0, start) +
      chars +
      this.value.slice(start + chars.length)
    void this.#commit(next, start + chars.length)
  }

  #onInput(index: number, event: Event) {
    event.stopPropagation()
    if (!(event.target instanceof HTMLInputElement)) return
    const chars = this.#accept(event.target.value)
    event.target.value = this.value[index] ?? ""
    if (chars) this.#fill(index, chars.slice(-this.length))
  }

  #onKeyDown(index: number, event: KeyboardEvent) {
    const forward = getComputedStyle(this).direction === "rtl" ? -1 : 1
    const move =
      event.key === "ArrowLeft"
        ? index - forward
        : event.key === "ArrowRight"
          ? index + forward
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? this.length - 1
              : undefined
    if (move !== undefined) {
      event.preventDefault()
      this.#cells[Math.max(0, Math.min(this.length - 1, move))]?.focus()
      return
    }
    if (event.key !== "Backspace") return
    event.preventDefault()
    const at = this.value[index] ? index : index - 1
    if (at < 0) return
    void this.#commit(this.value.slice(0, at) + this.value.slice(at + 1), at)
  }

  override render() {
    return html`<div
      part="pin"
      class="newt-pin"
      role="group"
      aria-label=${this.label || "Code"}
    >
      ${Array.from(
        { length: this.length },
        (_, index) =>
          html`<input
            part="cell"
            class="newt-pin__cell"
            type="text"
            inputmode=${this.alphanumeric ? "text" : "numeric"}
            autocomplete=${index === 0 ? "one-time-code" : nothing}
            aria-label="Character ${index + 1} of ${this.length}"
            .value=${this.value[index] ?? ""}
            ?disabled=${this.isDisabled}
            @input=${(event: Event) => this.#onInput(index, event)}
            @keydown=${(event: KeyboardEvent) => this.#onKeyDown(index, event)}
            @focus=${(event: Event) => {
              if (event.target instanceof HTMLInputElement)
                event.target.select()
            }}
            @paste=${(event: ClipboardEvent) => {
              event.preventDefault()
              const chars = this.#accept(
                event.clipboardData?.getData("text") ?? ""
              )
              if (chars) this.#fill(index, chars)
            }}
          />`
      )}
    </div>`
  }
}

define("newt-pin-input", NewtPinInput)

declare global {
  interface HTMLElementTagNameMap {
    "newt-pin-input": NewtPinInput
  }
}
