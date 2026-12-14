import { html, nothing } from "lit"

import { define, sheet } from "./base"
import { NewtFormElement, emitInput, missing } from "./form"
import { hostCss } from "./static"

import css from "../../cli/registry/html/components/color-picker.css?raw"

const DEFAULTS =
  "#5865f2:Indigo,#3ba55d:Green,#1abc9c:Teal,#3498db:Blue,#9b59b6:Purple,#e91e63:Pink,#f1c40f:Yellow,#e67e22:Orange,#ed4245:Red,#95a5a6:Grey"

/**
 * `<newt-color-picker label="Role colour" colors="#5865f2:Indigo,…" custom>`:
 * a radio group of swatches, plus the native picker with `custom`.
 */
export class NewtColorPicker extends NewtFormElement {
  static override shadowRootOptions = {
    ...NewtFormElement.shadowRootOptions,
    delegatesFocus: true,
  }
  static override styles = [hostCss("block"), sheet(css)]
  static override properties = {
    ...NewtFormElement.properties,
    value: { type: String },
    colors: { type: String },
    label: { type: String },
    custom: { type: Boolean },
  }
  static events = ["input", "change"]

  declare value: string
  declare colors: string
  declare label: string
  declare custom: boolean

  constructor() {
    super()
    this.value = ""
    this.colors = ""
    this.label = ""
    this.custom = false
  }

  get swatches() {
    return (this.colors || DEFAULTS).split(",").map((entry) => {
      const [color = "", name] = entry.split(":")
      return { color: color.trim(), name: name?.trim() || color.trim() }
    })
  }

  protected override formValue() {
    return this.value || null
  }

  protected override validate() {
    return this.required && !this.value ? missing("Pick a colour.") : undefined
  }

  override formResetCallback() {
    this.value = this.getAttribute("value") ?? ""
  }

  #pick(value: string) {
    this.value = value
    emitInput(this)
  }

  override render() {
    const swatches = this.swatches
    const isCustom =
      Boolean(this.value) && !swatches.some((s) => s.color === this.value)
    return html`<div
      part="picker"
      class="newt-color-picker${this.isDisabled ? " newt-color-picker--disabled" : ""}"
      role="group"
      aria-label=${this.label || "Colour"}
    >
      ${
        this.custom
          ? html`<label
              class="newt-color-picker__custom${
                isCustom ? " newt-color-picker__custom--active" : ""
              }"
              style=${isCustom ? `--newt-swatch: ${this.value}` : nothing}
            >
              <input
                class="newt-color-picker__native"
                type="color"
                aria-label="Custom colour"
                .value=${isCustom ? this.value : "#000000"}
                ?disabled=${this.isDisabled}
                @input=${(event: Event) => {
                  event.stopPropagation()
                  if (event.target instanceof HTMLInputElement)
                    this.#pick(event.target.value)
                }}
              />
              <span class="newt-color-picker__dropper" aria-hidden="true"
                >✎</span
              >
            </label>`
          : nothing
      }
      <div class="newt-color-picker__grid">
        ${swatches.map(
          ({ color, name }) =>
            html`<label
              class="newt-color-picker__swatch"
              style="--newt-swatch: ${color}"
            >
              <input
                class="newt-color-picker__input"
                type="radio"
                name="swatch"
                value=${color}
                .checked=${color === this.value}
                ?disabled=${this.isDisabled}
                @input=${(event: Event) => event.stopPropagation()}
                @change=${() => this.#pick(color)}
              />
              <span class="newt-color-picker__chip" aria-hidden="true"
                ><svg viewBox="0 0 16 16">
                  <path
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    d="m3 8 3.5 3.5L13 5"
                  /></svg
              ></span>
              <span class="newt-color-picker__name">${name}</span>
            </label>`
        )}
      </div>
    </div>`
  }
}

define("newt-color-picker", NewtColorPicker)

declare global {
  interface HTMLElementTagNameMap {
    "newt-color-picker": NewtColorPicker
  }
}
