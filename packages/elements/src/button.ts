import { NewtElement, define, oneOf, part } from "./base"
import type { ElementMeta } from "./base"

import css from "../../cli/registry/html/components/button.css?raw"

const VARIANTS = ["primary", "secondary", "success", "danger", "link"] as const
const SIZES = ["xs", "sm", "md", "lg"] as const

/**
 * `<newt-button variant="danger" size="sm" loading>Delete</newt-button>`
 *
 * The shadow tree is the registry's own markup (`.newt-btn` around a label), so
 * `button.css` is adopted unchanged. Form behaviour is the element's job, not
 * the inner `<button>`'s: that button lives in a shadow root, outside the form.
 */
export class NewtButton extends NewtElement {
  protected readonly styles = [css]
  static formAssociated = true
  static observedAttributes = [
    "variant",
    "size",
    "type",
    "disabled",
    "loading",
    "full",
  ]
  static meta: ElementMeta = {
    enums: {
      variant: VARIANTS,
      size: SIZES,
      type: ["button", "submit", "reset"],
    },
    flags: ["disabled", "loading", "full"],
  }

  #internals = this.attachInternals()
  #button!: HTMLButtonElement
  #fieldsetDisabled = false

  protected render() {
    this.root.innerHTML = `<button part="button" class="newt-btn"><span class="newt-btn__label"><slot></slot></span></button>`
  }

  protected override hydrate() {
    this.#button = part(this.root, "button", HTMLButtonElement)
    this.#button.addEventListener("click", this.#onClick)
    this.#sync()
  }

  attributeChangedCallback() {
    if (this.#button) this.#sync()
  }

  /** `variant`, defaulting to `primary`; an unknown value falls back to it. */
  get variant() {
    return oneOf(VARIANTS, this.getAttribute("variant")) ?? "primary"
  }
  set variant(value: string) {
    this.setAttribute("variant", value)
  }

  get loading() {
    return this.hasAttribute("loading")
  }
  set loading(value: boolean) {
    this.toggleAttribute("loading", value)
  }

  get disabled() {
    return this.hasAttribute("disabled")
  }
  set disabled(value: boolean) {
    this.toggleAttribute("disabled", value)
  }

  get type(): "button" | "submit" | "reset" {
    const value = this.getAttribute("type")
    return value === "submit" || value === "reset" ? value : "button"
  }

  /**
   * A loading button stays focusable but does not act, like `button.js`: the
   * click is stopped before it reaches the page's listeners or the form.
   */
  #onClick = (event: Event) => {
    if (this.loading || this.disabled) {
      event.preventDefault()
      event.stopImmediatePropagation()
      return
    }
    const form = this.#internals.form
    if (!form) return
    if (this.type === "submit") form.requestSubmit()
    else if (this.type === "reset") form.reset()
  }

  #sync() {
    const button = this.#button
    const size = oneOf(SIZES, this.getAttribute("size"))
    button.className = [
      "newt-btn",
      `newt-btn--${this.variant}`,
      size && `newt-btn--${size}`,
      this.loading && "newt-btn--loading",
      this.hasAttribute("full") && "newt-btn--full",
    ]
      .filter(Boolean)
      .join(" ")
    // Loading does not set `disabled`: the button has to keep focus.
    button.disabled = this.disabled || this.#fieldsetDisabled
    if (this.loading) button.setAttribute("aria-busy", "true")
    else button.removeAttribute("aria-busy")
    const dots = button.querySelector(".newt-btn__dots")
    if (this.loading && !dots) {
      button.insertAdjacentHTML(
        "beforeend",
        `<span class="newt-btn__dots" aria-hidden="true"><span></span><span></span><span></span></span>`
      )
    } else if (!this.loading) dots?.remove()
  }

  /** Called when an ancestor `<fieldset disabled>` changes. */
  formDisabledCallback(disabled: boolean) {
    this.#fieldsetDisabled = disabled
    if (this.#button) this.#sync()
  }
}

define("newt-button", NewtButton)

declare global {
  interface HTMLElementTagNameMap {
    "newt-button": NewtButton
  }
}
