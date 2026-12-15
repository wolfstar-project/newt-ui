import { NewtFloatingElement } from "./floating"
import "./menu-item"
import { fire } from "./static"

/** Roving focus, typeahead and selection over `<newt-menu-item>` children. */
export abstract class NewtMenuElement extends NewtFloatingElement {
  static override events = ["toggle", "select"]

  #query = ""
  #timer = 0

  constructor() {
    super()
    this.addEventListener("keydown", (event) => this.#onKeyDown(event))
    this.addEventListener("click", (event) => {
      const item =
        event.target instanceof Element
          ? event.target.closest("newt-menu-item")
          : null
      if (item) this.#choose(item)
    })
  }

  get items() {
    return [
      ...this.querySelectorAll<HTMLElement>("newt-menu-item:not([disabled])"),
    ]
  }

  #choose(item: Element) {
    if (item.hasAttribute("disabled")) return
    const value = item.getAttribute("value") ?? item.textContent?.trim() ?? ""
    if (fire(this, "select", { value })) this.hide(true)
  }

  /** Opens and focuses an entry, once the panel has rendered. */
  async openAt(index: number) {
    this.show()
    await this.updateComplete
    this.items.at(index)?.focus()
  }

  #onKeyDown(event: KeyboardEvent) {
    const items = this.items
    const focused = items.findIndex((item) => item === event.target)
    const { key } = event
    if (!this.open) {
      if (key !== "ArrowDown" && key !== "ArrowUp") return
      event.preventDefault()
      void this.openAt(key === "ArrowDown" ? 0 : -1)
      return
    }
    if (key === "Tab") return this.hide()
    let next: number
    if (key === "ArrowDown") next = (focused + 1) % items.length
    else if (key === "ArrowUp")
      next = focused <= 0 ? items.length - 1 : focused - 1
    else if (key === "Home") next = 0
    else if (key === "End") next = items.length - 1
    else if ((key === "Enter" || key === " ") && focused >= 0) {
      event.preventDefault()
      return this.#choose(items[focused]!)
    } else {
      if (key.length !== 1 || event.ctrlKey || event.metaKey) return
      clearTimeout(this.#timer)
      this.#query += key.toLowerCase()
      this.#timer = window.setTimeout(() => (this.#query = ""), 500)
      next = items.findIndex((item) =>
        item.textContent?.trim().toLowerCase().startsWith(this.#query)
      )
      if (next < 0) return
    }
    event.preventDefault()
    items[next]?.focus()
  }
}
