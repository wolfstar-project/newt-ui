import { NewtElement } from "./base"

/**
 * A trigger in the light DOM and a panel in the shadow root: what `popover`,
 * `dropdown` and `context-menu` share. Outside presses and Escape close it,
 * and focus goes back to the trigger.
 */
export abstract class NewtFloatingElement extends NewtElement {
  static override properties = { open: { type: Boolean, reflect: true } }
  static events = ["toggle"]

  declare open: boolean

  constructor() {
    super()
    this.open = false
    this.addEventListener("keydown", (event) => {
      if (event.key !== "Escape" || !this.open) return
      event.preventDefault()
      event.stopPropagation()
      this.hide(true)
    })
  }

  override connectedCallback() {
    super.connectedCallback()
    document.addEventListener("click", this.#onOutside, true)
  }

  override disconnectedCallback() {
    super.disconnectedCallback()
    document.removeEventListener("click", this.#onOutside, true)
  }

  get trigger() {
    return this.querySelector<HTMLElement>(":scope > [slot=trigger]")
  }

  show() {
    this.open = true
  }

  hide(restoreFocus = false) {
    if (!this.open) return
    this.open = false
    if (restoreFocus) this.trigger?.focus()
  }

  toggle() {
    if (this.open) this.hide()
    else this.show()
  }

  protected override updated(changed: Map<PropertyKey, unknown>) {
    const trigger = this.trigger
    trigger?.setAttribute("aria-expanded", String(this.open))
    if (changed.has("open") && changed.get("open") !== undefined)
      this.dispatchEvent(new Event("toggle"))
  }

  #onOutside = (event: Event) => {
    if (!event.composedPath().includes(this)) this.hide()
  }
}
