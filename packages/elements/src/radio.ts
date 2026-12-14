import { NewtElement, define, part } from "./base"
import type { ElementMeta } from "./base"

import css from "../../cli/registry/html/components/radio.css?raw"

const host = `:host{display:block}:host([hidden]){display:none}`
const groupHost = `:host{display:block}:host([hidden]){display:none}`

const radioValue = (radio: Element) =>
  radio.getAttribute("value") ?? radio.textContent?.trim() ?? ""

/**
 * `<newt-radio value="push-to-talk">Push to Talk</newt-radio>`, a choice in a
 * `<newt-radio-group>`. A `description` slot adds the registry's second line.
 * The group owns the state: it sets `checked` and the roving tabindex.
 */
export class NewtRadio extends NewtElement {
  protected readonly styles = [css, host]
  static observedAttributes = ["checked", "disabled", "data-tab-stop"]
  static meta: ElementMeta = {
    attributes: ["value"],
    flags: ["checked", "disabled"],
  }

  #button?: HTMLElement

  get value() {
    return this.getAttribute("value") ?? this.textContent?.trim() ?? ""
  }
  set value(value: string) {
    this.setAttribute("value", value)
  }

  get checked() {
    return this.hasAttribute("checked")
  }
  set checked(value: boolean) {
    this.toggleAttribute("checked", value)
  }

  get disabled() {
    return this.hasAttribute("disabled")
  }
  set disabled(value: boolean) {
    this.toggleAttribute("disabled", value)
  }

  /** The control the group focuses. */
  override focus(options?: FocusOptions) {
    this.#button?.focus(options)
  }

  protected render() {
    this.root.innerHTML = `<button part="radio" class="newt-radio" type="button" role="radio" aria-checked="false" tabindex="-1"><span class="newt-radio__control" aria-hidden="true"></span><span class="newt-radio__body"><span><slot></slot></span><span class="newt-radio__description"><slot name="description"></slot></span></span></button>`
  }

  protected override hydrate() {
    this.#button = part(this.root, ".newt-radio", HTMLElement)
    this.#sync()
  }

  attributeChangedCallback() {
    if (this.#button) this.#sync()
  }

  #sync() {
    const button = this.#button
    if (!button) return
    button.setAttribute("aria-checked", String(this.checked))
    // Set by the group: whether this row is the tab stop.
    button.setAttribute(
      "tabindex",
      this.hasAttribute("data-tab-stop") ? "0" : "-1"
    )
    if (this.disabled) button.setAttribute("aria-disabled", "true")
    else button.removeAttribute("aria-disabled")
  }
}

/**
 * ```html
 * <form>
 *   <newt-radio-group name="mode" label="Input mode" value="voice">
 *     <newt-radio value="voice">Voice Activity</newt-radio>
 *     <newt-radio value="ptt">Push to Talk</newt-radio>
 *   </newt-radio-group>
 * </form>
 * ```
 *
 * `role="radiogroup"` in the shadow root, a roving tabindex over the slotted
 * radios and the arrow keys, as `radio.js` does. Form-associated: `name`,
 * `value`, `required` and `disabled` take part in the form, with reset and
 * restore. Events: `input` and `change`.
 */
export class NewtRadioGroup extends NewtElement {
  protected readonly styles = [css, groupHost]
  static formAssociated = true
  static observedAttributes = ["value", "label", "disabled", "required"]
  static meta: ElementMeta = {
    attributes: ["name"],
    flags: ["disabled", "required"],
    events: ["input", "change"],
  }

  #internals = this.attachInternals()
  #group?: HTMLElement
  #slot?: HTMLSlotElement
  #value = ""
  #fieldsetDisabled = false

  get value() {
    return this.#value
  }
  set value(value: string) {
    this.setAttribute("value", value)
  }

  get name() {
    return this.getAttribute("name") ?? ""
  }

  get disabled() {
    return this.hasAttribute("disabled") || this.#fieldsetDisabled
  }
  set disabled(value: boolean) {
    this.toggleAttribute("disabled", value)
  }

  get required() {
    return this.hasAttribute("required")
  }
  set required(value: boolean) {
    this.toggleAttribute("required", value)
  }

  protected render() {
    this.root.innerHTML = `<div part="group" class="newt-radio-group" role="radiogroup"><slot></slot></div>`
  }

  protected override hydrate() {
    this.#group = part(this.root, ".newt-radio-group", HTMLElement)
    this.#slot = part(this.root, "slot", HTMLSlotElement)
    this.#value = this.getAttribute("value") ?? ""
    this.#slot.addEventListener("slotchange", () => this.#sync())
    this.addEventListener("click", this.#onClick)
    this.addEventListener("keydown", this.#onKeydown)
    this.#sync()
  }

  attributeChangedCallback(
    name: string,
    _before: string | null,
    after: string | null
  ) {
    if (name === "value") this.#value = after ?? ""
    if (this.#group) this.#sync()
  }

  /**
   * Matched by tag, not by `instanceof`: a radio can still be a plain
   * `HTMLElement` while the group first looks at it (parents upgrade first),
   * so state goes through attributes and `radioValue`, never through getters.
   */
  get #radios() {
    return (this.#slot?.assignedElements({ flatten: true }) ?? []).filter(
      (el) => el.localName === "newt-radio"
    )
  }

  #enabled() {
    return this.#radios.filter((radio) => !radio.hasAttribute("disabled"))
  }

  #pick(radio: Element) {
    const value = radioValue(radio)
    if (
      this.disabled ||
      radio.hasAttribute("disabled") ||
      value === this.#value
    )
      return
    this.#value = value
    this.#sync()
    if (radio instanceof NewtRadio) radio.focus()
    this.dispatchEvent(new Event("input", { bubbles: true, composed: true }))
    this.dispatchEvent(new Event("change", { bubbles: true }))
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
    const current = enabled.findIndex(
      (radio) => radioValue(radio) === this.#value
    )
    const focused = enabled.findIndex((radio) => radio === event.target)
    const from = focused === -1 ? current : focused
    let next: number
    if (event.key === "ArrowDown" || event.key === forward) {
      next = (from + 1) % enabled.length
    } else if (event.key === "ArrowUp" || event.key === backward) {
      next = (from - 1 + enabled.length) % enabled.length
    } else if (event.key === "Home") next = 0
    else if (event.key === "End") next = enabled.length - 1
    else return
    event.preventDefault()
    const radio = enabled[next]
    if (radio) this.#pick(radio)
  }

  #sync() {
    const group = this.#group
    if (!group) return
    const label = this.getAttribute("label")
    if (label) group.setAttribute("aria-label", label)
    else group.removeAttribute("aria-label")
    if (this.disabled) group.setAttribute("aria-disabled", "true")
    else group.removeAttribute("aria-disabled")

    const radios = this.#radios
    const selected = radios.find((radio) => radioValue(radio) === this.#value)
    // With nothing selected the first enabled radio is the tab stop.
    const stop = selected ?? this.#enabled()[0]
    for (const radio of radios) {
      radio.toggleAttribute("checked", radio === selected)
      radio.toggleAttribute("data-tab-stop", radio === stop)
    }
    this.#internals.setFormValue(selected ? this.#value : null)
    if (this.required && !selected) {
      this.#internals.setValidity(
        { valueMissing: true },
        "Please choose an option.",
        group
      )
    } else this.#internals.setValidity({})
  }

  formResetCallback() {
    this.#value = this.getAttribute("value") ?? ""
    this.#sync()
  }

  formStateRestoreCallback(state: string | File | FormData | null) {
    if (state === null || state instanceof File || state instanceof FormData)
      return
    this.#value = state
    this.#sync()
  }

  formDisabledCallback(disabled: boolean) {
    this.#fieldsetDisabled = disabled
    if (this.#group) this.#sync()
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
