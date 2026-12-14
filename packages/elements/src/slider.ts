import { html, nothing } from "lit"

import { define, sheet } from "./base"
import { NewtFormElement } from "./form"
import { hostCss } from "./static"

import css from "../../cli/registry/html/components/slider.css?raw"

/**
 * `<newt-slider label="Volume" min="0" max="200" value="80" marks="0%,100%,200%">`
 */
export class NewtSlider extends NewtFormElement {
  static override shadowRootOptions = {
    ...NewtFormElement.shadowRootOptions,
    delegatesFocus: true,
  }
  static override styles = [hostCss("block"), sheet(css)]
  static override properties = {
    ...NewtFormElement.properties,
    value: { type: Number },
    min: { type: Number },
    max: { type: Number },
    step: { type: Number },
    label: { type: String },
    marks: { type: String },
  }
  static events = ["input", "change"]

  declare value: number
  declare min: number
  declare max: number
  declare step: number
  declare label: string
  declare marks: string

  constructor() {
    super()
    this.value = 0
    this.min = 0
    this.max = 100
    this.step = 1
    this.label = ""
    this.marks = ""
  }

  protected override formValue() {
    return String(this.value)
  }

  override formResetCallback() {
    this.value = Number(this.getAttribute("value") ?? this.min)
  }

  override render() {
    const span = this.max - this.min
    const ratio = span
      ? Math.min(1, Math.max(0, (this.value - this.min) / span))
      : 0
    const marks = this.marks ? this.marks.split(",") : []
    return html`<div
      part="slider"
      class="newt-slider${this.isDisabled ? " newt-slider--disabled" : ""}"
      style="--newt-slider-ratio: ${ratio}"
    >
      ${
        marks.length
          ? html`<div class="newt-slider__marks" aria-hidden="true">
              ${marks.map(
                (mark, index) =>
                  html`<span
                    class="newt-slider__mark"
                    style="--newt-slider-at: ${marks.length > 1 ? index / (marks.length - 1) : 0}"
                    >${mark}</span
                  >`
              )}
            </div>`
          : nothing
      }
      <div class="newt-slider__control">
        <input
          class="newt-slider__input"
          type="range"
          min=${this.min}
          max=${this.max}
          step=${this.step}
          .value=${String(this.value)}
          aria-label=${this.label || this.name}
          ?disabled=${this.isDisabled}
          @input=${(event: Event) => {
            if (event.target instanceof HTMLInputElement)
              this.value = Number(event.target.value)
          }}
          @change=${() => this.dispatchEvent(new Event("change", { bubbles: true }))}
        />
        <div class="newt-slider__track" part="track">
          <div class="newt-slider__fill"></div>
        </div>
        <div class="newt-slider__thumb" part="thumb"></div>
      </div>
    </div>`
  }
}

define("newt-slider", NewtSlider)

declare global {
  interface HTMLElementTagNameMap {
    "newt-slider": NewtSlider
  }
}
