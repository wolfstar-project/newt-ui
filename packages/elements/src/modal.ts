import { NewtElement, define, oneOf, part, setModifiers, uid } from "./base"

const FOCUSABLE = [
  "[autofocus]",
  "button:not([disabled])",
  "a[href]",
  "input:not([disabled]):not([type=hidden])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[tabindex]:not([tabindex='-1'])",
].join(",")

const SIZES = ["sm", "md", "lg"] as const

/** Where a child goes, by its `slot` attribute. Anything else is the body. */
const REGIONS = ["title", "description", "footer"] as const

/**
 * `<newt-modal open label="Delete channel" size="sm">`
 *
 * Two ways to write it, both light DOM:
 *
 * - **Markup the author wrote**: a `<dialog class="newt-modal-frame">` around
 *   the registry's `.newt-modal-overlay` (see `modal.html`). The element only
 *   adds behaviour and moves nothing, so React and Vue keep owning their
 *   nodes. This is the mode to use inside a framework.
 * - **Convenience**: no `<dialog>`; the element builds one and sorts its
 *   children into the regions by their `slot` attribute (`title`,
 *   `description`, `footer`, else body). That moves nodes, which a framework
 *   that later inserts a sibling cannot cope with (see FINDINGS.md).
 *
 * A native `<dialog>` opened with `showModal()` supplies the focus trap,
 * `inert` outside, Escape and top-layer stacking. Because the content is now a
 * descendant of the dialog, the browser's own initial focus and
 * `aria-labelledby` work without the workarounds the shadow DOM spike needed.
 *
 * Styling is `modal.css` from the registry; its `.newt-modal-frame` rules turn
 * the dialog into a transparent, full-size frame for the overlay.
 *
 * Events: `close`, once the dialog has left.
 */
export class NewtModal extends NewtElement {
  static observedAttributes = ["open", "label", "size"]

  #dialog!: HTMLDialogElement
  #overlay!: HTMLElement
  #panel!: HTMLElement
  #regions!: Record<(typeof REGIONS)[number] | "body", HTMLElement>
  #opener: Element | null = null
  #closing = false
  #adopted = false
  #children = new MutationObserver(() => this.#project())

  protected build() {
    this.style.display = "contents"
    const written = this.querySelector(":scope > dialog")
    if (written instanceof HTMLDialogElement) {
      // The author wrote the registry markup (a `<dialog>` around
      // `.newt-modal-overlay`, see `modal.html`). Nothing is moved, so a
      // framework keeps owning every node it rendered, and the author wires
      // `aria-labelledby` and `aria-describedby` with ids of their own.
      this.#adopted = true
      this.#dialog = written
    } else {
      this.#dialog = this.#render()
    }
    this.#overlay = part(this.#dialog, ".newt-modal-overlay", HTMLElement)
    this.#panel = part(this.#dialog, ".newt-modal", HTMLElement)

    // Escape fires `cancel` on a modal dialog; route it through our own close
    // so the exit animation plays.
    this.#dialog.addEventListener("cancel", (event) => {
      event.preventDefault()
      this.close()
    })
    this.#overlay.addEventListener("click", (event) => {
      if (event.target === this.#overlay) this.close()
    })
    this.#dialog.addEventListener("click", (event) => {
      const target = event.target
      if (
        target instanceof Element &&
        target.closest("[data-newt-modal-close]")
      )
        this.close()
    })

    if (!this.#adopted) this.#project()
    this.#syncSize()
    if (this.open) this.#show()
  }

  /** The convenience mode: builds the markup and sorts the children into it. */
  #render(): HTMLDialogElement {
    const id = uid("newt-modal")
    this.insertAdjacentHTML(
      "beforeend",
      `<dialog class="newt-modal-frame">
        <div class="newt-modal-overlay">
          <div class="newt-modal newt-modal--md" tabindex="-1">
            <div class="newt-modal__header">
              <div class="newt-modal__title" id="${id}-title" role="heading" aria-level="2"></div>
              <div class="newt-modal__description" id="${id}-description"></div>
            </div>
            <div class="newt-modal__body"></div>
            <div class="newt-modal__footer"></div>
          </div>
        </div>
      </dialog>`
    )
    const dialog = part(this, "dialog", HTMLDialogElement)
    this.#regions = {
      title: part(dialog, ".newt-modal__title", HTMLElement),
      description: part(dialog, ".newt-modal__description", HTMLElement),
      body: part(dialog, ".newt-modal__body", HTMLElement),
      footer: part(dialog, ".newt-modal__footer", HTMLElement),
    }
    return dialog
  }

  protected override connected() {
    if (!this.#adopted) this.#children.observe(this, { childList: true })
  }

  protected override disconnected() {
    this.#children.disconnect()
  }

  attributeChangedCallback(name: string) {
    if (!this.#dialog) return
    if (name === "open") {
      if (this.open) this.#show()
      else this.#hide()
    } else if (name === "size") this.#syncSize()
    else this.#syncName()
  }

  get open() {
    return this.hasAttribute("open")
  }
  set open(value: boolean) {
    this.toggleAttribute("open", value)
  }

  show() {
    this.open = true
  }
  close() {
    this.open = false
  }

  /** Moves the host's own children into the regions they name. */
  #project() {
    if (this.#adopted) return
    // oxlint-disable-next-line unicorn/no-useless-spread -- children move out of the live collection
    for (const child of [...this.children]) {
      if (child === this.#dialog) continue
      const name = child.getAttribute("slot")
      const region = REGIONS.find((item) => item === name)
      this.#regions[region ?? "body"].append(child)
    }
    // An empty region would still take up its gap.
    for (const name of REGIONS) {
      this.#regions[name].hidden = this.#regions[name].childElementCount === 0
    }
    this.#syncName()
  }

  #show() {
    this.#overlay.dataset.state = this.#panel.dataset.state = "open"
    // Reopened while the exit animation was still playing: the dialog never
    // left, so cancel the exit instead of showing it twice.
    if (this.#dialog.open) {
      this.#closing = false
      return
    }
    this.#opener = document.activeElement
    this.#dialog.showModal()
    // The browser focuses the first focusable descendant, or the dialog. The
    // panel is the better fallback: it is the thing with a name.
    const first = this.#panel.querySelector(FOCUSABLE)
    if (first instanceof HTMLElement) first.focus()
    else this.#panel.focus()
  }

  #hide() {
    if (!this.#dialog.open || this.#closing) return
    this.#closing = true
    this.#overlay.dataset.state = this.#panel.dataset.state = "closed"
    const finish = (event?: Event) => {
      // Not our own panel's animation (it bubbled up), or reopened meanwhile.
      if (event && event.target !== this.#panel) return
      if (!this.#closing) return
      this.#closing = false
      this.#dialog.close()
      if (this.#opener instanceof HTMLElement) this.#opener.focus()
      this.#opener = null
      this.dispatchEvent(new Event("close"))
    }
    const name = getComputedStyle(this.#panel).animationName
    if (!name || name === "none") return finish()
    this.#panel.addEventListener("animationend", finish, { once: true })
    this.#panel.addEventListener("animationcancel", finish, { once: true })
  }

  #syncSize() {
    const size = oneOf(SIZES, this.getAttribute("size")) ?? "md"
    setModifiers(this.#panel, "newt-modal", [size])
    this.#panel.dataset.state = this.#overlay.dataset.state ?? ""
  }

  /**
   * The same-tree id reference the registry markup uses: the dialog is named
   * by its title and described by its description. The `label` attribute wins
   * when there is no title element to point at.
   */
  #syncName() {
    if (this.#adopted) return
    const dialog = this.#dialog
    const label = this.getAttribute("label")
    const hasTitle = !this.#regions.title.hidden
    const hasDescription = !this.#regions.description.hidden
    if (hasTitle) {
      dialog.setAttribute("aria-labelledby", this.#regions.title.id)
      dialog.removeAttribute("aria-label")
    } else {
      dialog.removeAttribute("aria-labelledby")
      if (label) dialog.setAttribute("aria-label", label)
      else dialog.removeAttribute("aria-label")
    }
    if (hasDescription) {
      dialog.setAttribute("aria-describedby", this.#regions.description.id)
    } else dialog.removeAttribute("aria-describedby")
  }
}

define("newt-modal", NewtModal)

declare global {
  interface HTMLElementTagNameMap {
    "newt-modal": NewtModal
  }
}
