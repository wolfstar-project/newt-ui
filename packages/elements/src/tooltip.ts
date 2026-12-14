import { css as litCss, html } from "lit"

import { NewtElement, define, oneOf, sheet } from "./base"
import { hostCss } from "./static"

import css from "../../cli/registry/html/components/tooltip.css?raw"

const SIDES = ["top", "bottom", "start", "end"] as const

/**
 * `<newt-tooltip text="Pin"><button>📌</button></newt-tooltip>`. Shows on hover
 * and keyboard focus; Escape dismisses it. The trigger gets the text as its
 * accessible description.
 */
export class NewtTooltip extends NewtElement {
  static override styles = [
    hostCss("inline-block"),
    sheet(css),
    litCss`
      .newt-tooltip:focus-within .newt-tooltip__bubble {
        opacity: 1;
        visibility: visible;
      }
    `,
  ]
  static override properties = {
    text: { type: String },
    side: { type: String, values: SIDES },
    dismissed: { state: true },
  }

  declare text: string
  declare side: string | undefined
  declare dismissed: boolean

  constructor() {
    super()
    this.text = ""
    this.dismissed = false
    this.addEventListener("pointerleave", () => (this.dismissed = false))
    this.addEventListener("focusout", () => (this.dismissed = false))
  }

  override connectedCallback() {
    super.connectedCallback()
    document.addEventListener("keydown", this.#onKeyDown, true)
  }

  override disconnectedCallback() {
    super.disconnectedCallback()
    document.removeEventListener("keydown", this.#onKeyDown, true)
  }

  #onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "Escape") return
    if (this.matches(":hover, :focus-within")) this.dismissed = true
  }

  /** The bubble is in another tree, so the trigger gets the text itself. */
  #describe = () => {
    for (const child of this.children)
      child.setAttribute("aria-description", this.text)
  }

  protected override updated() {
    this.#describe()
  }

  override render() {
    const side = oneOf(SIDES, this.side)
    return html`<span
      class="newt-tooltip${side && side !== "top" ? ` newt-tooltip--${side}` : ""}"
      ?data-dismissed=${this.dismissed}
    >
      <slot @slotchange=${this.#describe}></slot>
      <span part="bubble" class="newt-tooltip__bubble" role="tooltip"
        >${this.text}</span
      >
    </span>`
  }
}

define("newt-tooltip", NewtTooltip)

declare global {
  interface HTMLElementTagNameMap {
    "newt-tooltip": NewtTooltip
  }
}
