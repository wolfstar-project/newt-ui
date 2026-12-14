import { html, nothing } from "lit"

import { define, part, sheet } from "./base"
import { NewtFormElement, emitInput, missing } from "./form"
import "./select-menu"
import { hostCss } from "./static"

import css from "../../cli/registry/html/components/entity-select.css?raw"

const label = (option: Element) => option.textContent?.trim() ?? ""
const value = (option: Element) => option.getAttribute("value") ?? label(option)
const disabled = (option: Element) => option.hasAttribute("disabled")

/**
 * A select for members, roles or channels, over `<newt-option>` children
 * (`color` and `count` attributes are shown). With `max` above 1 it is a
 * multi-select and submits one entry per choice.
 */
export class NewtEntitySelect extends NewtFormElement {
  static override shadowRootOptions = {
    ...NewtFormElement.shadowRootOptions,
    delegatesFocus: true,
  }
  static override styles = [hostCss("block"), sheet(css)]
  static override properties = {
    ...NewtFormElement.properties,
    value: { type: String },
    max: { type: Number },
    placeholder: { type: String },
    label: { type: String },
    expanded: { state: true },
    active: { state: true },
    above: { state: true },
  }
  static events = ["input", "change"]

  declare value: string
  declare max: number
  declare placeholder: string
  declare label: string
  declare expanded: boolean
  declare active: number
  declare above: boolean

  #observer = new MutationObserver(() => {
    this.syncForm()
    this.requestUpdate()
  })

  constructor() {
    super()
    this.value = ""
    this.max = 1
    this.placeholder = "Make a selection"
    this.label = ""
    this.expanded = false
    this.active = -1
    this.above = false
  }

  override connectedCallback() {
    super.connectedCallback()
    document.addEventListener("click", this.#onOutside)
    this.#observer.observe(this, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
    })
  }

  override disconnectedCallback() {
    super.disconnectedCallback()
    document.removeEventListener("click", this.#onOutside)
    this.#observer.disconnect()
  }

  get options() {
    return [...this.querySelectorAll(":scope > newt-option")]
  }

  /** The chosen values, in the order of the options. */
  get values() {
    const chosen = new Set(this.value.split(",").filter(Boolean))
    return this.options.map(value).filter((v) => chosen.has(v))
  }

  protected override formValue() {
    const data = new FormData()
    for (const chosen of this.value.split(",").filter(Boolean))
      data.append(this.name, chosen)
    return data
  }

  protected override validate() {
    return this.required && !this.value
      ? missing("Make a selection.")
      : undefined
  }

  override formResetCallback() {
    this.value = this.getAttribute("value") ?? ""
  }

  get #multiple() {
    return this.max > 1
  }

  #step(from: number, direction: 1 | -1) {
    const options = this.options
    for (let i = 1; i <= options.length; i++) {
      const index = (from + direction * i + options.length * 2) % options.length
      if (!disabled(options[index]!)) return index
    }
    return -1
  }

  #open() {
    if (this.expanded || this.isDisabled) return
    this.expanded = true
    this.active = this.#step(-1, 1)
    const box = this.getBoundingClientRect()
    const below = window.innerHeight - box.bottom
    this.above = below < 240 && box.top > below
  }

  #close() {
    this.expanded = false
    this.active = -1
  }

  #choose(index: number) {
    const option = this.options[index]
    if (!option || disabled(option)) return
    const picked = value(option)
    const chosen = this.values
    let next: string[]
    if (chosen.includes(picked)) next = chosen.filter((v) => v !== picked)
    else if (!this.#multiple) next = [picked]
    else if (chosen.length < this.max) next = [...chosen, picked]
    else return
    this.value = next.join(",")
    if (!this.#multiple) this.#close()
    part(this.shadowRoot!, "button", HTMLButtonElement).focus()
    emitInput(this)
  }

  #onKeyDown = (event: KeyboardEvent) => {
    const { key } = event
    if (key === "Tab") return this.#close()
    if (key === "Escape") {
      if (!this.expanded) return
      event.preventDefault()
      event.stopPropagation()
      return this.#close()
    }
    if (!["ArrowDown", "ArrowUp", "Home", "End", "Enter", " "].includes(key))
      return
    event.preventDefault()
    if (!this.expanded) return this.#open()
    if (key === "Enter" || key === " ") this.#choose(this.active)
    else if (key === "Home") this.active = this.#step(-1, 1)
    else if (key === "End") this.active = this.#step(0, -1)
    else this.active = this.#step(this.active, key === "ArrowDown" ? 1 : -1)
  }

  #onOutside = (event: Event) => {
    if (!event.composedPath().includes(this)) this.#close()
  }

  override render() {
    const options = this.options
    const chosen = this.values
    const selected = options.filter((o) => chosen.includes(value(o)))
    const name = this.label || this.placeholder
    return html`<div part="root" class="newt-entity-select">
      <button
        part="trigger"
        class="newt-entity-select__trigger"
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-controls="listbox"
        aria-expanded=${String(this.expanded)}
        aria-label=${name}
        aria-activedescendant=${this.active >= 0 ? `option-${this.active}` : nothing}
        ?disabled=${this.isDisabled}
        @click=${() => (this.expanded ? this.#close() : this.#open())}
        @keydown=${this.#onKeyDown}
      >
        <span class="newt-entity-select__values">
          ${
            selected.length
              ? selected.map(
                  (option) =>
                    html`<span
                      class=${this.#multiple ? "newt-entity-select__chip" : ""}
                      style="color: ${option.getAttribute("color") ?? "inherit"}"
                      >${label(option)}</span
                    >`
                )
              : html`<span class="newt-entity-select__placeholder"
                  >${this.placeholder}</span
                >`
          }
        </span>
        <span class="newt-entity-select__caret" aria-hidden="true">⌄</span>
      </button>
      <div
        class="newt-entity-select__panel"
        data-placement=${this.above ? "above" : "below"}
        ?hidden=${!this.expanded}
      >
        <ul
          id="listbox"
          class="newt-entity-select__listbox"
          role="listbox"
          aria-label=${name}
          aria-multiselectable=${String(this.#multiple)}
          @mousedown=${(event: Event) => event.preventDefault()}
        >
          ${options.map(
            (option, index) =>
              html`<li
                id="option-${index}"
                role="option"
                class="newt-entity-select__option${
                  index === this.active
                    ? " newt-entity-select__option--active"
                    : ""
                }"
                aria-selected=${String(chosen.includes(value(option)))}
                aria-disabled=${disabled(option) ? "true" : nothing}
                @click=${() => this.#choose(index)}
              >
                <span
                  class="newt-entity-select__label"
                  style="color: ${option.getAttribute("color") ?? "inherit"}"
                  >${label(option)}</span
                >
                ${
                  option.hasAttribute("count")
                    ? html`<span class="newt-entity-select__count"
                        >${option.getAttribute("count")}</span
                      >`
                    : nothing
                }
                <span class="newt-entity-select__box" aria-hidden="true"
                  >${chosen.includes(value(option)) ? "✓" : ""}</span
                >
              </li>`
          )}
        </ul>
      </div>
      <slot style="display: none"></slot>
    </div>`
  }
}

define("newt-entity-select", NewtEntitySelect)

declare global {
  interface HTMLElementTagNameMap {
    "newt-entity-select": NewtEntitySelect
  }
}
