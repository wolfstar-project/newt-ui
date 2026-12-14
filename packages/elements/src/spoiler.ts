import { NewtElement, define, part } from "./base"
import type { ElementMeta } from "./base"

import css from "../../cli/registry/html/components/spoiler.css?raw"

const host = `:host{display:inline}`

/**
 * `<newt-spoiler label="Spoiler, click to reveal">hidden text</newt-spoiler>`
 *
 * Hidden, the content is `inert` and the chip is a button named by `label`.
 * A click, Enter or Space reveals it; revealed, it is plain text again. The
 * `revealed` attribute reflects the state and fires a `change` event.
 */
export class NewtSpoiler extends NewtElement {
  protected readonly styles = [css, host]
  static observedAttributes = ["revealed", "label"]
  static meta: ElementMeta = { flags: ["revealed"], events: ["change"] }

  #chip?: HTMLElement
  #content?: HTMLElement

  get revealed() {
    return this.hasAttribute("revealed")
  }
  set revealed(value: boolean) {
    this.toggleAttribute("revealed", value)
  }

  get label() {
    return this.getAttribute("label") ?? "Spoiler, click to reveal"
  }
  set label(value: string) {
    this.setAttribute("label", value)
  }

  protected render() {
    this.root.innerHTML = `<span part="spoiler" class="newt-spoiler"><span class="newt-spoiler__content"><slot></slot></span></span>`
  }

  protected override hydrate() {
    this.#chip = part(this.root, ".newt-spoiler", HTMLElement)
    this.#content = part(this.root, ".newt-spoiler__content", HTMLElement)
    this.#chip.addEventListener("click", this.#onClick)
    this.#chip.addEventListener("keydown", this.#onKeydown)
    this.#sync()
  }

  attributeChangedCallback(name: string) {
    if (!this.#chip) return
    this.#sync()
    // Only the reveal is an event: `label` changes are the page's own.
    if (name === "revealed") {
      this.dispatchEvent(new Event("change", { bubbles: true }))
    }
  }

  #onClick = () => {
    this.revealed = !this.revealed
  }

  #onKeydown = (event: KeyboardEvent) => {
    if (this.revealed) return
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault()
      this.revealed = true
    }
  }

  #sync() {
    const chip = this.#chip
    const content = this.#content
    if (!chip || !content) return
    const revealed = this.revealed
    chip.className = revealed
      ? "newt-spoiler newt-spoiler--revealed"
      : "newt-spoiler"
    content.toggleAttribute("inert", !revealed)
    if (revealed) {
      chip.removeAttribute("role")
      chip.removeAttribute("tabindex")
      chip.removeAttribute("aria-label")
      chip.removeAttribute("aria-expanded")
    } else {
      chip.setAttribute("role", "button")
      chip.setAttribute("tabindex", "0")
      chip.setAttribute("aria-label", this.label)
      chip.setAttribute("aria-expanded", "false")
    }
  }
}

define("newt-spoiler", NewtSpoiler)

declare global {
  interface HTMLElementTagNameMap {
    "newt-spoiler": NewtSpoiler
  }
}
