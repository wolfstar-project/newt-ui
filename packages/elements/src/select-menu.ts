import { NewtElement, define, part, uid } from "./base"

const CHEVRON = `<svg class="newt-select-menu__chevron" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M5.3 9.3a1 1 0 0 1 1.4 0l5.3 5.29 5.3-5.3a1 1 0 1 1 1.4 1.42l-6 6a1 1 0 0 1-1.4 0l-6-6a1 1 0 0 1 0-1.42Z"/></svg>`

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
  // Setters as well as getters: Vue and Svelte assign `value` and `disabled`
  // as properties when the element has them, and a getter-only property makes
  // that assignment throw.
  get value() {
    return optionValue(this)
  }
  set value(value: string) {
    this.setAttribute("value", value)
  }
  get label() {
    return optionLabel(this)
  }
  get disabled() {
    return optionDisabled(this)
  }
  set disabled(value: boolean) {
    this.toggleAttribute("disabled", value)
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
 * The options are children the author writes, so a framework renders them as
 * it does any child; the element hides them and draws the registry's combobox
 * and listbox beside them. Everything is in one tree, so `aria-controls`,
 * `aria-activedescendant` and a `<label for>` outside the element all resolve
 * with plain ids.
 *
 * Form-associated: `name`, `value`, `required` and `disabled` take part in the
 * form, and reset and restore are handled. Events: `input` and `change`.
 */
export class NewtSelectMenu extends NewtElement {
  static formAssociated = true
  static observedAttributes = ["value", "placeholder", "disabled", "required"]

  #internals = this.attachInternals()
  #fieldsetDisabled = false
  #value = ""
  #active = -1
  #isOpen = false
  #query = ""
  #queryTimer = 0
  #dirty = false
  #id = uid("newt-select")
  #root!: HTMLElement
  #observer = new MutationObserver((records) => {
    // The listbox is rebuilt inside the element; only the author's options
    // are of interest.
    if (records.every((record) => this.#root.contains(record.target))) return
    // Options that arrive after the first render (a framework mounting the
    // children after the menu) can still decide the initial value.
    if (!this.#dirty) this.#value = this.#initialValue()
    this.#syncOptions()
  })
  #trigger!: HTMLButtonElement
  #label!: HTMLElement
  #panel!: HTMLElement
  #list!: HTMLElement

  protected build() {
    this.style.display = "block"
    this.insertAdjacentHTML(
      "beforeend",
      `<div class="newt-select-menu">
        <button class="newt-select-menu__trigger" type="button"
          role="combobox" aria-haspopup="listbox" aria-expanded="false"
          aria-controls="${this.#id}-listbox">
          <span class="newt-select-menu__leading"><span class="newt-select-menu__value"></span></span>
          ${CHEVRON}
        </button>
        <div class="newt-select-menu__panel" data-placement="below" data-state="closed" hidden>
          <ul class="newt-select-menu__listbox" id="${this.#id}-listbox" role="listbox"></ul>
        </div>
      </div>`
    )
    this.#root = part(this, ".newt-select-menu", HTMLElement)
    this.#trigger = part(this, "button", HTMLButtonElement)
    this.#label = part(this, ".newt-select-menu__value", HTMLElement)
    this.#panel = part(this, ".newt-select-menu__panel", HTMLElement)
    this.#list = part(this, "ul", HTMLElement)

    this.#trigger.addEventListener("click", () => this.#toggle())
    this.#trigger.addEventListener("keydown", (event) => this.#onKeyDown(event))
    this.#list.addEventListener("click", (event) => {
      if (!(event.target instanceof Element)) return
      const item = event.target.closest("[role=option]")
      if (item instanceof HTMLElement) this.#choose(Number(item.dataset.index))
    })
    // Keeps focus on the trigger while the pointer is on an option.
    this.#list.addEventListener("mousedown", (event) => event.preventDefault())

    this.#value = this.#initialValue()
    this.#syncOptions()
  }

  /** Listens while connected, so a moved element picks its listeners up again. */
  protected override connected() {
    // Options may have changed while it was detached and unobserved.
    if (!this.#dirty) this.#value = this.#initialValue()
    this.#syncOptions()
    document.addEventListener("click", this.#onOutside)
    this.#observer.observe(this, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ["value", "disabled"],
    })
  }

  protected override disconnected() {
    document.removeEventListener("click", this.#onOutside)
    this.#observer.disconnect()
  }

  attributeChangedCallback(
    name: string,
    _old: string | null,
    next: string | null
  ) {
    if (!this.#trigger) return
    if (name === "value") this.#setValue(next ?? "")
    else this.#syncOptions()
  }

  get options(): Element[] {
    return [...this.querySelectorAll(":scope > newt-option")]
  }
  get value() {
    return this.#value
  }
  set value(value: string) {
    this.#setValue(value)
  }
  get disabled() {
    return this.hasAttribute("disabled") || this.#fieldsetDisabled
  }
  get required() {
    return this.hasAttribute("required")
  }
  get name() {
    return this.getAttribute("name") ?? ""
  }
  get form() {
    return this.#internals.form
  }
  get validity() {
    return this.#internals.validity
  }
  checkValidity() {
    return this.#internals.checkValidity()
  }
  reportValidity() {
    return this.#internals.reportValidity()
  }

  // Form-associated callbacks.
  formResetCallback() {
    this.#dirty = false
    this.#value = this.#initialValue()
    this.#syncOptions()
  }
  formStateRestoreCallback(state: string | File | FormData | null) {
    if (state === null || state instanceof File || state instanceof FormData)
      return
    this.#setValue(state)
  }
  formDisabledCallback(disabled: boolean) {
    this.#fieldsetDisabled = disabled
    if (this.#trigger) this.#syncOptions()
  }

  /** The `value` attribute, else the option marked `selected`, else none. */
  #initialValue() {
    const marked = this.options.find((option) =>
      option.hasAttribute("selected")
    )
    return this.getAttribute("value") ?? (marked ? optionValue(marked) : "")
  }

  #setValue(value: string) {
    this.#dirty = true
    this.#value = value
    this.#syncOptions()
  }

  /** Rebuilds the listbox and the form state from the light DOM options. */
  #syncOptions() {
    const options = this.options
    // The author's options are data for the listbox, not something to show.
    for (const option of options) option.toggleAttribute("hidden", true)
    const selected = options.findIndex(
      (option) => optionValue(option) === this.#value
    )
    this.#list.replaceChildren(
      ...options.map((option, index) => {
        const item = document.createElement("li")
        item.className = "newt-select-menu__option"
        item.id = `${this.#id}-option-${index}`
        item.dataset.index = String(index)
        item.setAttribute("role", "option")
        item.setAttribute("aria-selected", String(index === selected))
        if (index === selected)
          item.classList.add("newt-select-menu__option--selected")
        if (optionDisabled(option)) item.setAttribute("aria-disabled", "true")
        item.innerHTML = `<span class="newt-select-menu__option-body"><span class="newt-select-menu__option-label"></span></span>`
        item.querySelector(".newt-select-menu__option-label")!.textContent =
          optionLabel(option)
        return item
      })
    )
    this.#label.textContent =
      (options[selected] && optionLabel(options[selected])) ??
      this.getAttribute("placeholder") ??
      ""
    this.#trigger.disabled = this.disabled
    if (this.required) this.#trigger.setAttribute("aria-required", "true")
    else this.#trigger.removeAttribute("aria-required")
    this.#internals.setFormValue(this.#value || null)
    if (this.required && !this.#value) {
      this.#internals.setValidity(
        { valueMissing: true },
        "Select an option",
        this.#trigger
      )
    } else this.#internals.setValidity({})
    this.#highlight(this.#isOpen ? this.#active : -1)
  }

  #highlight(index: number) {
    this.#active = index
    this.#list.querySelectorAll("[role=option]").forEach((item, i) => {
      item.classList.toggle("newt-select-menu__option--active", i === index)
    })
    const id = index >= 0 ? `${this.#id}-option-${index}` : null
    if (id) this.#trigger.setAttribute("aria-activedescendant", id)
    else this.#trigger.removeAttribute("aria-activedescendant")
    this.#list
      .querySelector(`[id$='-option-${index}']`)
      ?.scrollIntoView?.({ block: "nearest" })
  }

  #open() {
    if (this.#isOpen || this.disabled) return
    this.#isOpen = true
    this.#panel.hidden = false
    this.#panel.dataset.state = "open"
    this.#trigger.setAttribute("aria-expanded", "true")
    this.#place()
    const selected = this.options.findIndex(
      (o) => optionValue(o) === this.#value
    )
    this.#highlight(selected >= 0 ? selected : this.#step(-1, 1))
  }

  #close() {
    if (!this.#isOpen) return
    this.#isOpen = false
    this.#panel.hidden = true
    this.#panel.dataset.state = "closed"
    this.#trigger.setAttribute("aria-expanded", "false")
    this.#highlight(-1)
  }

  #toggle() {
    if (this.#isOpen) this.#close()
    else this.#open()
  }

  /** Flips above the trigger when the panel would run past the viewport. */
  #place() {
    this.#panel.dataset.placement = "below"
    const { bottom } = this.#panel.getBoundingClientRect()
    if (bottom > window.innerHeight) this.#panel.dataset.placement = "above"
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
    const changed = optionValue(option) !== this.#value
    this.#setValue(optionValue(option))
    this.#close()
    this.#trigger.focus()
    if (changed) {
      this.dispatchEvent(new Event("input", { bubbles: true, composed: true }))
      this.dispatchEvent(new Event("change", { bubbles: true }))
    }
  }

  #onKeyDown(event: KeyboardEvent) {
    const { key } = event
    if (key === "ArrowDown" || key === "ArrowUp") {
      event.preventDefault()
      if (!this.#isOpen) return this.#open()
      this.#highlight(this.#step(this.#active, key === "ArrowDown" ? 1 : -1))
    } else if (key === "Home" || key === "End") {
      if (!this.#isOpen) return
      event.preventDefault()
      this.#highlight(key === "Home" ? this.#step(-1, 1) : this.#step(0, -1))
    } else if (key === "Enter" || key === " ") {
      event.preventDefault()
      if (this.#isOpen) this.#choose(this.#active)
      else this.#open()
    } else if (key === "Escape") {
      if (!this.#isOpen) return
      event.preventDefault()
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
    const start = this.#isOpen
      ? this.#active
      : options.findIndex((o) => optionValue(o) === this.#value)
    for (let i = 0; i < options.length; i++) {
      const index =
        (start + (this.#query.length > 1 ? 0 : 1) + i + options.length) %
        options.length
      const option = options[index]!
      if (
        !optionDisabled(option) &&
        optionLabel(option).toLowerCase().startsWith(this.#query)
      ) {
        if (this.#isOpen) this.#highlight(index)
        else this.#choose(index)
        return
      }
    }
  }

  #onOutside = (event: Event) => {
    if (!event.composedPath().includes(this)) this.#close()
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
