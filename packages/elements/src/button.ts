import { html, nothing } from "lit"
import { classMap } from "lit/directives/class-map.js"

import { define, oneOf, sheet } from "./base"
import { NewtFormElement } from "./form"

import css from "../../cli/registry/html/components/button.css?raw"

const VARIANTS = ["primary", "secondary", "success", "danger", "link"] as const
const SIZES = ["xs", "sm", "md", "message", "lg", "icon"] as const
const TYPES = ["button", "submit", "reset"] as const

/**
 * `<newt-button variant="danger" size="sm" loading>Delete</newt-button>`
 *
 * With `href` it renders a link; a disabled link drops its `href`. An
 * icon-only button (`size="icon"`) takes its name from `label`.
 *
 * The shadow tree is the registry's own markup (`.newt-btn` around a label), so
 * `button.css` is adopted unchanged. Form behaviour is the element's job, not
 * the inner `<button>`'s: that button lives in a shadow root, outside the form.
 */
export class NewtButton extends NewtFormElement {
  static override styles = [
    sheet(css),
    sheet("a.newt-btn{text-decoration:none}"),
  ]

  static override properties = {
    ...NewtFormElement.properties,
    variant: { type: String, reflect: true, values: VARIANTS },
    size: { type: String, reflect: true, values: SIZES },
    type: { type: String, reflect: true, values: TYPES },
    loading: { type: Boolean, reflect: true },
    full: { type: Boolean, reflect: true },
    label: { type: String },
    href: { type: String, reflect: true },
    target: { type: String },
    rel: { type: String },
  }

  declare variant: string | undefined
  declare size: string | undefined
  declare type: string | undefined
  declare loading: boolean
  declare full: boolean
  declare label: string | undefined
  declare href: string | undefined
  declare target: string | undefined
  declare rel: string | undefined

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
    if (this.href) return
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
    const content = html`<span class="newt-btn__label"><slot></slot></span>${
        this.loading
          ? html`<span class="newt-btn__dots" aria-hidden="true"
              ><span></span><span></span><span></span
            ></span>`
          : nothing
      }`
    const name = this.label || (this.getAttribute("aria-label") ?? nothing)
    const busy = this.loading ? "true" : nothing
    if (this.href)
      return html`<a
        part="button"
        class=${classMap(classes)}
        href=${this.isDisabled ? nothing : this.href}
        target=${this.target ?? nothing}
        rel=${this.rel ?? (this.target === "_blank" ? "noreferrer" : nothing)}
        aria-disabled=${this.isDisabled ? "true" : nothing}
        aria-label=${name}
        aria-busy=${busy}
        @click=${this.#onClick}
        >${content}</a
      >`
    // Loading does not set `disabled`: the button has to keep focus.
    return html`<button
      part="button"
      type="button"
      class=${classMap(classes)}
      ?disabled=${this.isDisabled}
      aria-label=${name}
      aria-busy=${busy}
      @click=${this.#onClick}
    >
      ${content}
    </button>`
  }
}

define("newt-button", NewtButton)

declare global {
  interface HTMLElementTagNameMap {
    "newt-button": NewtButton
  }
}
