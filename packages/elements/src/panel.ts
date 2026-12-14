import { NewtElement } from "./base"
import { fire } from "./static"

/** The open panels, oldest first: Escape closes the newest. */
const stack: NewtPanelElement[] = []

/** Makes everything beside `element` and its ancestors inert. */
function isolate(element: Element) {
  const inerted: HTMLElement[] = []
  let node = element
  while (node !== document.body && node.parentElement) {
    for (const sibling of node.parentElement.children) {
      if (sibling === node || !(sibling instanceof HTMLElement)) continue
      if (sibling.inert) continue
      sibling.inert = true
      inerted.push(sibling)
    }
    node = node.parentElement
  }
  return inerted
}

/**
 * A non-native dialog shown in place, such as a side panel or a sheet. Unless
 * `inline`, it takes focus, and Escape or a `[data-newt-close]` control closes
 * it: it fires `close` and, unless that is cancelled, leaves the page and
 * hands focus back. With `modal` the rest of the page is inert and a press
 * outside closes it.
 */
export abstract class NewtPanelElement extends NewtElement {
  static override properties = {
    label: { type: String },
    inline: { type: Boolean, reflect: true },
    modal: { type: Boolean, reflect: true },
  }
  static events = ["close"]

  declare label: string
  declare inline: boolean
  declare modal: boolean

  #opener: Element | null = null
  #inerted: HTMLElement[] = []

  constructor() {
    super()
    this.label = ""
    this.inline = false
    this.modal = false
    this.addEventListener("click", (event) => {
      const closes = event
        .composedPath()
        .some(
          (node) =>
            node instanceof Element && node.hasAttribute("data-newt-close")
        )
      if (closes) this.close()
    })
  }

  override connectedCallback() {
    super.connectedCallback()
    if (this.inline) return
    this.#opener = this.contains(document.activeElement)
      ? null
      : document.activeElement
    stack.push(this)
    this.setAttribute("role", "dialog")
    this.tabIndex = -1
    document.addEventListener("keydown", this.#onKeyDown)
    document.addEventListener("pointerdown", this.#onPointerDown, true)
    void this.updateComplete.then(() => {
      if (this.modal) this.#inerted = isolate(this)
      if (!this.matches(":focus-within")) this.focus()
    })
  }

  override disconnectedCallback() {
    super.disconnectedCallback()
    const at = stack.indexOf(this)
    if (at >= 0) stack.splice(at, 1)
    for (const element of this.#inerted) element.inert = false
    this.#inerted = []
    document.removeEventListener("keydown", this.#onKeyDown)
    document.removeEventListener("pointerdown", this.#onPointerDown, true)
  }

  close() {
    if (!fire(this, "close")) return
    const opener = this.#opener
    this.remove()
    if (opener instanceof HTMLElement && opener.isConnected) opener.focus()
  }

  #onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "Escape" || event.defaultPrevented) return
    if (stack.at(-1) !== this) return
    event.preventDefault()
    this.close()
  }

  #onPointerDown = (event: Event) => {
    if (!this.modal || stack.at(-1) !== this) return
    if (event.composedPath().includes(this)) return
    event.preventDefault()
    this.close()
  }

  protected override updated() {
    if (this.label) this.setAttribute("aria-label", this.label)
  }
}
