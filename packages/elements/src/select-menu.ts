import { css as litCss, html, nothing } from "lit"

import { define, part, sheet } from "./base"
import type { ElementMeta } from "./base"
import { NewtFormElement, emitInput, missing } from "./form"

import css from "../../cli/registry/html/components/select-menu.css?raw"

const host = litCss`
  :host { display: block; }
  slot { display: none; }
`

const chevron = html`<svg
  class="newt-select-menu__chevron"
  viewBox="0 0 24 24"
  aria-hidden="true"
  focusable="false"
>
  <path
    fill="currentColor"
    d="M5.3 9.3a1 1 0 0 1 1.4 0l5.3 5.29 5.3-5.3a1 1 0 1 1 1.4 1.42l-6 6a1 1 0 0 1-1.4 0l-6-6a1 1 0 0 1 0-1.42Z"
  />
</svg>`

/*
 * The menu reads its options through these helpers, never through
 * `NewtOption`'s own getters: on first parse the parent upgrades before its
 * children, so a `newt-option` can still be a plain `HTMLElement` when the
 * menu first looks at it.
 */
const optionLabel = (option: Element) => option.textContent?.trim() ?? ""
const optionValue = (option: Element) =>
  option.getAttribute("value") ?? optionLabel(option)
const optionDisabled = (option: Element) => option.hasAttribute("disabled")

/** `<newt-option value="one" disabled>Option one</newt-option>` */
export class NewtOption extends HTMLElement {
  static meta: ElementMeta = {
    attributes: ["value", "color", "count"],
    flags: ["disabled"],
  }

  get value() {
    return optionValue(this)
  }
  get label() {
    return optionLabel(this)
  }
  get disabled() {
    return optionDisabled(this)
  }
}

/**
 * ```html
 * <form>
 *   <newt-select-menu name="region" required placeholder="Pick a region">
 *     <newt-option value="eu">Europe</newt-option>
 *     <newt-option value="us" disabled>US</newt-option>
 *   </newt-select-menu>
 * </form>
 * ```
 *
 * The options are light DOM children, so a framework renders them as it does
 * any child. The combobox and the listbox are in the shadow root, which keeps
 * `aria-controls` and `aria-activedescendant` inside one root.
 *
 * Form-associated: `name`, `value`, `required` and `disabled` take part in the
 * form, and reset and restore are handled. Events: `input` and `change`.
 */
export class NewtSelectMenu extends NewtFormElement {
  static override styles = [sheet(css), host]

  static override properties = {
    ...NewtFormElement.properties,
    value: { type: String },
    placeholder: { type: String },
    active: { state: true },
    expanded: { state: true },
    above: { state: true },
  }
  static events = ["input", "change"]

  declare value: string
  declare placeholder: string
  declare active: number
  declare expanded: boolean
  declare above: boolean

  #query = ""
  #queryTimer = 0
  #dirty = false
  #observer = new MutationObserver(() => {
    // Options that arrive after the first render (a framework mounting the
    // children after the menu) can still decide the initial value.
    if (!this.#dirty) this.#adopt(this.#initialValue())
    this.syncForm()
    this.requestUpdate()
  })

  constructor() {
    super()
    this.value = ""
    this.placeholder = ""
    this.active = -1
    this.expanded = false
    this.above = false
  }

  /** Listens while connected, so a moved element picks its listeners up again. */
  override connectedCallback() {
    super.connectedCallback()
    // Options may have changed while it was detached and unobserved.
    if (!this.#dirty) this.#adopt(this.#initialValue())
    document.addEventListener("click", this.#onOutside)
    this.#observer.observe(this, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ["value", "disabled", "selected"],
    })
  }

  override disconnectedCallback() {
    super.disconnectedCallback()
    document.removeEventListener("click", this.#onOutside)
    this.#observer.disconnect()
  }

  override attributeChangedCallback(
    name: string,
    old: string | null,
    next: string | null
  ) {
    // An explicit value wins over the options' `selected` from then on.
    if (name === "value" && next !== null) this.#dirty = true
    super.attributeChangedCallback(name, old, next)
  }

  get options(): Element[] {
    return [...this.querySelectorAll(":scope > newt-option")]
  }

  /** Chooses a value from code; the user's picks go through the listbox. */
  select(value: string) {
    this.#dirty = true
    this.value = value
  }

  protected override formValue() {
    return this.value || null
  }

  protected override validate() {
    return this.required && !this.value
      ? missing("Select an option")
      : undefined
  }

  override formResetCallback() {
    this.#dirty = false
    this.value = this.#initialValue()
  }

  override formStateRestoreCallback(state: string | File | FormData | null) {
    if (state === null || state instanceof File || state instanceof FormData)
      return
    this.select(state)
  }

  /** The `value` attribute, else the option marked `selected`, else none. */
  #initialValue() {
    const marked = this.options.find((option) =>
      option.hasAttribute("selected")
    )
    return this.getAttribute("value") ?? (marked ? optionValue(marked) : "")
  }

  #adopt(value: string) {
    if (value !== this.value) this.value = value
  }

  get #trigger() {
    return part(this.shadowRoot!, "button", HTMLButtonElement)
  }

  get #selected() {
    return this.options.findIndex((o) => optionValue(o) === this.value)
  }

  async #open() {
    if (this.expanded || this.isDisabled) return
    this.expanded = true
    this.above = false
    const selected = this.#selected
    this.active = selected >= 0 ? selected : this.#step(-1, 1)
    await this.updateComplete
    // Flips above the trigger when the panel would run past the viewport.
    const panel = this.shadowRoot!.querySelector(".newt-select-menu__panel")
    const bottom = panel?.getBoundingClientRect().bottom ?? 0
    this.above = bottom > window.innerHeight
  }

  #close() {
    this.expanded = false
    this.active = -1
  }

  #toggle = () => {
    if (this.expanded) this.#close()
    else void this.#open()
  }

  protected override updated(changed: Map<PropertyKey, unknown>) {
    super.updated(changed)
    if (changed.has("active") && this.active >= 0) {
      this.shadowRoot!.querySelector(
        `#option-${this.active}`
      )?.scrollIntoView?.({
        block: "nearest",
      })
    }
  }

  /** Next enabled option from `from` in `direction`, wrapping; -1 if none. */
  #step(from: number, direction: 1 | -1) {
    const options = this.options
    for (let i = 1; i <= options.length; i++) {
      const index = (from + direction * i + options.length * 2) % options.length
      if (!optionDisabled(options[index]!)) return index
    }
    return -1
  }

  #choose(index: number) {
    const option = this.options[index]
    if (!option || optionDisabled(option)) return
    const changed = optionValue(option) !== this.value
    this.select(optionValue(option))
    this.#close()
    this.#trigger.focus()
    if (changed) emitInput(this)
  }

  #onKeyDown = (event: KeyboardEvent) => {
    const { key } = event
    if (key === "ArrowDown" || key === "ArrowUp") {
      event.preventDefault()
      if (!this.expanded) return void this.#open()
      this.active = this.#step(this.active, key === "ArrowDown" ? 1 : -1)
    } else if (key === "Home" || key === "End") {
      if (!this.expanded) return
      event.preventDefault()
      this.active = key === "Home" ? this.#step(-1, 1) : this.#step(0, -1)
    } else if (key === "Enter" || key === " ") {
      event.preventDefault()
      if (this.expanded) this.#choose(this.active)
      else void this.#open()
    } else if (key === "Escape") {
      if (!this.expanded) return
      event.preventDefault()
      event.stopPropagation()
      this.#close()
    } else if (key === "Tab") {
      this.#close()
    } else if (
      key.length === 1 &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey
    ) {
      this.#typeahead(key)
    }
  }

  /** Jumps to the next option whose label starts with what was just typed. */
  #typeahead(char: string) {
    clearTimeout(this.#queryTimer)
    this.#query += char.toLowerCase()
    this.#queryTimer = window.setTimeout(() => (this.#query = ""), 500)
    const options = this.options
    const start = this.expanded ? this.active : this.#selected
    for (let i = 0; i < options.length; i++) {
      const index =
        (start + (this.#query.length > 1 ? 0 : 1) + i + options.length) %
        options.length
      const option = options[index]!
      if (
        !optionDisabled(option) &&
        optionLabel(option).toLowerCase().startsWith(this.#query)
      ) {
        if (this.expanded) this.active = index
        else this.#choose(index)
        return
      }
    }
  }

  #onOutside = (event: Event) => {
    if (!event.composedPath().includes(this)) this.#close()
  }

  override render() {
    const options = this.options
    const selected = this.#selected
    const current = options[selected]
    return html`<div class="newt-select-menu" part="root">
      <button
        class="newt-select-menu__trigger"
        part="trigger"
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-controls="listbox"
        aria-expanded=${String(this.expanded)}
        aria-required=${this.required ? "true" : nothing}
        aria-activedescendant=${this.active >= 0 ? `option-${this.active}` : nothing}
        ?disabled=${this.isDisabled}
        @click=${this.#toggle}
        @keydown=${this.#onKeyDown}
      >
        <span class="newt-select-menu__leading"
          ><span class="newt-select-menu__value" part="value"
            >${current ? optionLabel(current) : this.placeholder}</span
          ></span
        >
        ${chevron}
      </button>
      <div
        class="newt-select-menu__panel"
        part="panel"
        data-placement=${this.above ? "above" : "below"}
        data-state=${this.expanded ? "open" : "closed"}
        ?hidden=${!this.expanded}
      >
        <ul
          class="newt-select-menu__listbox"
          part="listbox"
          id="listbox"
          role="listbox"
          @mousedown=${(event: Event) => event.preventDefault()}
        >
          ${options.map(
            (option, index) =>
              html`<li
                class="newt-select-menu__option ${
                  index === selected ? "newt-select-menu__option--selected" : ""
                } ${index === this.active ? "newt-select-menu__option--active" : ""}"
                id="option-${index}"
                role="option"
                aria-selected=${String(index === selected)}
                aria-disabled=${optionDisabled(option) ? "true" : nothing}
                @click=${() => this.#choose(index)}
              >
                <span class="newt-select-menu__option-body"
                  ><span class="newt-select-menu__option-label"
                    >${optionLabel(option)}</span
                  ></span
                >
              </li>`
          )}
        </ul>
      </div>
      <slot></slot>
    </div>`
  }
}

define("newt-option", NewtOption)
define("newt-select-menu", NewtSelectMenu)

declare global {
  interface HTMLElementTagNameMap {
    "newt-option": NewtOption
    "newt-select-menu": NewtSelectMenu
  }
}
