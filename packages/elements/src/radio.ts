import { html, nothing } from "lit"

import { NewtElement, define, sheet } from "./base"
import { NewtFormElement, emitInput, missing } from "./form"
import { hostCss } from "./static"

import css from "../../cli/registry/html/components/radio.css?raw"

const radioValue = (radio: Element) =>
  radio.getAttribute("value") ?? radio.textContent?.trim() ?? ""

/**
 * `<newt-radio value="ptt">Push to Talk</newt-radio>`, a choice in a
 * `<newt-radio-group>`. A `description` slot adds the registry's second line.
 * The group owns the state: it sets `checked` and the roving tabindex.
 */
export class NewtRadio extends NewtElement {
  static override styles = [hostCss("block"), sheet(css)]
  static override properties = {
    value: { type: String },
    checked: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    tabStop: { type: Boolean, attribute: "data-tab-stop" },
  }

  declare value: string
  declare checked: boolean
  declare disabled: boolean
  declare tabStop: boolean

  constructor() {
    super()
    this.checked = false
    this.disabled = false
    this.tabStop = false
  }

  /** The control the group focuses. */
  override focus(options?: FocusOptions) {
    this.shadowRoot?.querySelector("button")?.focus(options)
  }

  override render() {
    return html`<button
      part="radio"
      class="newt-radio"
      type="button"
      role="radio"
      aria-checked=${String(this.checked)}
      aria-disabled=${this.disabled ? "true" : nothing}
      tabindex=${this.tabStop ? "0" : "-1"}
    >
      <span class="newt-radio__control" aria-hidden="true"></span
      ><span class="newt-radio__body"
        ><span><slot></slot></span
        ><span class="newt-radio__description"
          ><slot name="description"></slot></span
      ></span>
    </button>`
  }
}

/**
 * A `radiogroup` over slotted `<newt-radio>`s with a roving tabindex and the
 * arrow keys. Form-associated. Events: `input` and `change`.
 */
export class NewtRadioGroup extends NewtFormElement {
  static override styles = [hostCss("block"), sheet(css)]
  static override properties = {
    ...NewtFormElement.properties,
    value: { type: String },
    label: { type: String },
  }
  static events = ["input", "change"]

  declare value: string
  declare label: string

  constructor() {
    super()
    this.value = ""
    this.label = ""
    this.addEventListener("click", this.#onClick)
    this.addEventListener("keydown", this.#onKeydown)
  }

  /**
   * Matched by tag, not by `instanceof`: a radio can still be a plain
   * `HTMLElement` while the group first looks at it (parents upgrade first),
   * so state goes through attributes, never through getters.
   */
  get #radios() {
    return [...this.querySelectorAll("newt-radio")]
  }

  #enabled() {
    return this.#radios.filter((radio) => !radio.hasAttribute("disabled"))
  }

  protected override formValue() {
    const selected = this.#radios.some((r) => radioValue(r) === this.value)
    return selected ? this.value : null
  }

  protected override validate() {
    return this.required && this.formValue() === null
      ? missing("Please choose an option.")
      : undefined
  }

  #pick(radio: Element) {
    const value = radioValue(radio)
    if (this.isDisabled || radio.hasAttribute("disabled")) return
    if (value === this.value) return
    this.value = value
    this.#sync()
    if (radio instanceof HTMLElement) radio.focus()
    emitInput(this)
  }

  #onClick = (event: Event) => {
    const radio =
      event.target instanceof Element
        ? event.target.closest("newt-radio")
        : null
    if (radio) this.#pick(radio)
  }

  #onKeydown = (event: KeyboardEvent) => {
    const enabled = this.#enabled()
    if (!enabled.length) return
    const rtl = getComputedStyle(this).direction === "rtl"
    const forward = rtl ? "ArrowLeft" : "ArrowRight"
    const backward = rtl ? "ArrowRight" : "ArrowLeft"
    const current = enabled.findIndex((r) => radioValue(r) === this.value)
    const focused = enabled.findIndex((r) => r === event.target)
    const from = focused === -1 ? current : focused
    let next: number
    if (event.key === "ArrowDown" || event.key === forward)
      next = (from + 1) % enabled.length
    else if (event.key === "ArrowUp" || event.key === backward)
      next = (from - 1 + enabled.length) % enabled.length
    else if (event.key === "Home") next = 0
    else if (event.key === "End") next = enabled.length - 1
    else return
    event.preventDefault()
    const radio = enabled[next]
    if (radio) this.#pick(radio)
  }

  #sync() {
    const radios = this.#radios
    const selected = radios.find((r) => radioValue(r) === this.value)
    // With nothing selected the first enabled radio is the tab stop.
    const stop = selected ?? this.#enabled()[0]
    for (const radio of radios) {
      radio.toggleAttribute("checked", radio === selected)
      radio.toggleAttribute("data-tab-stop", radio === stop)
    }
    this.syncForm()
  }

  protected override updated(changed: Map<PropertyKey, unknown>) {
    super.updated(changed)
    this.#sync()
  }

  override formResetCallback() {
    this.value = this.getAttribute("value") ?? ""
  }

  override formStateRestoreCallback(state: string | File | FormData | null) {
    if (state === null || state instanceof File || state instanceof FormData)
      return
    this.value = state
  }

  override render() {
    return html`<div
      part="group"
      class="newt-radio-group"
      role="radiogroup"
      aria-label=${this.label || nothing}
      aria-disabled=${this.isDisabled ? "true" : nothing}
    >
      <slot @slotchange=${() => this.#sync()}></slot>
    </div>`
  }
}

define("newt-radio", NewtRadio)
define("newt-radio-group", NewtRadioGroup)

declare global {
  interface HTMLElementTagNameMap {
    "newt-radio": NewtRadio
    "newt-radio-group": NewtRadioGroup
  }
}
