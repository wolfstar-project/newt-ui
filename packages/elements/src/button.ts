import { html, nothing } from "lit"
import { classMap } from "lit/directives/class-map.js"

import { define, oneOf, sheet } from "./base"
import { NewtFormElement } from "./form"

import css from "../../cli/registry/html/components/button.css?raw"

const VARIANTS = ["primary", "secondary", "success", "danger", "link"] as const
const SIZES = ["xs", "sm", "md", "lg"] as const
const TYPES = ["button", "submit", "reset"] as const

/**
 * `<newt-button variant="danger" size="sm" loading>Delete</newt-button>`
 *
 * The shadow tree is the registry's own markup (`.newt-btn` around a label), so
 * `button.css` is adopted unchanged. Form behaviour is the element's job, not
 * the inner `<button>`'s: that button lives in a shadow root, outside the form.
 */
export class NewtButton extends NewtFormElement {
  static override styles = [sheet(css)]

  static override properties = {
    ...NewtFormElement.properties,
    variant: { type: String, reflect: true, values: VARIANTS },
    size: { type: String, reflect: true, values: SIZES },
    type: { type: String, reflect: true, values: TYPES },
    loading: { type: Boolean, reflect: true },
    full: { type: Boolean, reflect: true },
  }

  declare variant: string | undefined
  declare size: string | undefined
  declare type: string | undefined
  declare loading: boolean
  declare full: boolean

  constructor() {
    super()
    this.loading = false
    this.full = false
  }

  /**
   * A loading button stays focusable but does not act, like `button.js`: the
   * click is stopped before it reaches the page's listeners or the form.
   */
  #onClick = (event: Event) => {
    if (this.loading || this.isDisabled) {
      event.preventDefault()
      event.stopImmediatePropagation()
      return
    }
    if (this.type === "submit") this.form?.requestSubmit()
    else if (this.type === "reset") this.form?.reset()
  }

  override render() {
    const size = oneOf(SIZES, this.size)
    const classes = {
      "newt-btn": true,
      [`newt-btn--${oneOf(VARIANTS, this.variant) ?? "primary"}`]: true,
      [`newt-btn--${size}`]: Boolean(size),
      "newt-btn--loading": this.loading,
      "newt-btn--full": this.full,
    }
    // Loading does not set `disabled`: the button has to keep focus.
    return html`<button
      part="button"
      type="button"
      class=${classMap(classes)}
      ?disabled=${this.isDisabled}
      aria-busy=${this.loading ? "true" : nothing}
      @click=${this.#onClick}
    >
      <span class="newt-btn__label"><slot></slot></span>${
        this.loading
          ? html`<span class="newt-btn__dots" aria-hidden="true"
              ><span></span><span></span><span></span
            ></span>`
          : nothing
      }
    </button>`
  }
}

define("newt-button", NewtButton)

declare global {
  interface HTMLElementTagNameMap {
    "newt-button": NewtButton
  }
}
