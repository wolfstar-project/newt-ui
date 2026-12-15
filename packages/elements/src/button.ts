import { NewtElement, define, oneOf, part, setModifiers } from "./base"

const VARIANTS = ["primary", "secondary", "success", "danger", "link"] as const
const SIZES = ["xs", "sm", "md", "lg"] as const

/**
 * `<newt-button variant="danger" size="sm" loading>Delete</newt-button>`
 *
 * The element builds the registry's `<button class="newt-btn">` in light DOM
 * and moves its own children into the label. The button is a real button in
 * the page's form, so submit, reset, `form=`, `fieldset disabled` and the
 * native keyboard behaviour need no code here: that is what light DOM buys
 * over a shadow root.
 *
 * Styling is `button.css` from the registry, copied next to this file.
 */
export class NewtButton extends NewtElement {
  static observedAttributes = [
    "variant",
    "size",
    "type",
    "disabled",
    "loading",
    "full",
    "name",
    "value",
    "form",
  ]

  #button!: HTMLButtonElement
  #label!: HTMLElement
  #children = new MutationObserver(() => this.#adopt())

  protected build() {
    // The element is a wrapper with no box of its own: the button is the box.
    this.style.display = "contents"
    const existing = this.querySelector(":scope > button.newt-btn")
    if (existing instanceof HTMLButtonElement) {
      this.#button = existing
      this.#label = part(existing, ".newt-btn__label", HTMLElement)
    } else {
      this.#button = document.createElement("button")
      this.#label = document.createElement("span")
      this.#label.className = "newt-btn__label"
      this.#button.append(this.#label)
      this.append(this.#button)
    }
    this.#adopt()
    this.#button.addEventListener("click", this.#guard, true)
    this.#sync()
  }

  protected override connected() {
    this.#children.observe(this, { childList: true })
  }

  protected override disconnected() {
    this.#children.disconnect()
  }

  attributeChangedCallback() {
    if (this.#button) this.#sync()
  }

  /**
   * Moves what the author or a framework put in the element into the label.
   * A framework that renders into the element later is caught by the
   * observer; one that diffs those nodes afterwards is not (see FINDINGS.md).
   */
  #adopt() {
    // oxlint-disable-next-line unicorn/no-useless-spread -- nodes move out of the live list
    for (const node of [...this.childNodes]) {
      if (node !== this.#button) this.#label.append(node)
    }
  }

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
  set type(value: string) {
    this.setAttribute("type", value)
  }

  /**
   * A loading button stays focusable but does not act, like `button.js`: the
   * click, including the one Enter and Space fire, is stopped before it
   * reaches the page's listeners or submits the form.
   */
  #guard = (event: Event) => {
    if (!this.loading) return
    event.preventDefault()
    event.stopImmediatePropagation()
  }

  #sync() {
    const button = this.#button
    const size = oneOf(SIZES, this.getAttribute("size"))
    setModifiers(button, "newt-btn", [
      this.variant,
      size,
      this.loading && "loading",
      this.hasAttribute("full") && "full",
    ])
    button.type = this.type
    // Loading does not set `disabled`: the button has to keep focus.
    button.disabled = this.disabled
    for (const name of ["name", "value", "form"]) {
      const value = this.getAttribute(name)
      if (value === null) button.removeAttribute(name)
      else button.setAttribute(name, value)
    }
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
}

define("newt-button", NewtButton)

declare global {
  interface HTMLElementTagNameMap {
    "newt-button": NewtButton
  }
}
