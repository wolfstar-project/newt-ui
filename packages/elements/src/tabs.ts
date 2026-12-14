import { css as litCss, html, nothing } from "lit"

import { NewtElement, define, sheet } from "./base"
import { hostCss, rewrite } from "./static"

import css from "../../cli/registry/html/components/tabs.css?raw"

const tabCss = rewrite(css, [
  [".newt-tabs--pill .newt-tab", ":host([pill]) .newt-tab"],
  [".newt-tab:focus-visible", ":host(:focus-visible) .newt-tab"],
])

const disabled = (tab: Element) => tab.hasAttribute("disabled")

/** One tab of a `<newt-tabs>`: `value`, `disabled`. The host is the tab. */
export class NewtTab extends NewtElement {
  static override styles = [
    hostCss("inline-flex"),
    sheet(tabCss),
    litCss`:host { outline: none; }`,
  ]
  static override properties = {
    value: { type: String },
    selected: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    pill: { type: Boolean, reflect: true },
  }

  declare value: string
  declare selected: boolean
  declare disabled: boolean
  declare pill: boolean

  constructor() {
    super()
    this.value = ""
    this.selected = false
    this.disabled = false
    this.pill = false
  }

  override connectedCallback() {
    super.connectedCallback()
    this.slot = "tab"
    this.setAttribute("role", "tab")
  }

  override render() {
    return html`<span
      part="tab"
      class="newt-tab${this.selected ? " newt-tab--active" : ""}"
      aria-disabled=${this.disabled ? "true" : nothing}
      ><slot></slot
    ></span>`
  }
}

/** The panel of the tab with the same `value`. */
export class NewtTabPanel extends NewtElement {
  static override styles = [
    hostCss("block"),
    sheet(
      rewrite(css, [
        [
          ".newt-tab-panel:focus-visible",
          ":host(:focus-visible) .newt-tab-panel",
        ],
      ])
    ),
  ]
  static override properties = { value: { type: String } }

  declare value: string

  constructor() {
    super()
    this.value = ""
  }

  override connectedCallback() {
    super.connectedCallback()
    this.slot = "panel"
    this.setAttribute("role", "tabpanel")
    this.tabIndex = 0
  }

  override render() {
    return html`<div part="panel" class="newt-tab-panel"><slot></slot></div>`
  }
}

let sequence = 0

/**
 * `<newt-tabs value="roles" label="Settings" pill>` over `<newt-tab>`s and
 * `<newt-tab-panel>`s. Arrow keys, Home and End move and select. Fires
 * `change`. Tabs and panels stay in one tree, so ARIA IDs resolve.
 */
export class NewtTabs extends NewtElement {
  static override styles = [hostCss("block"), sheet(css)]
  static override properties = {
    value: { type: String },
    label: { type: String },
    pill: { type: Boolean, reflect: true },
  }
  static events = ["change"]

  declare value: string
  declare label: string | undefined
  declare pill: boolean

  #id = `newt-tabs-${++sequence}`

  constructor() {
    super()
    this.value = ""
    this.pill = false
    this.addEventListener("click", (event) => {
      const tab = this.#own(event)
      if (tab) this.#select(tab)
    })
    this.addEventListener("keydown", (event) => this.#onKeyDown(event))
  }

  get tabs() {
    return [...this.querySelectorAll<HTMLElement>(":scope > newt-tab")]
  }

  get panels() {
    return [...this.querySelectorAll<HTMLElement>(":scope > newt-tab-panel")]
  }

  #own(event: Event) {
    return this.tabs.find((tab) => event.composedPath().includes(tab))
  }

  #select(tab: HTMLElement) {
    if (disabled(tab)) return
    const value = tab.getAttribute("value") ?? ""
    tab.focus()
    if (value === this.value) return
    this.value = value
    this.dispatchEvent(new Event("change", { bubbles: true }))
  }

  #onKeyDown(event: KeyboardEvent) {
    const current = this.#own(event)
    if (!current) return
    const enabled = this.tabs.filter((tab) => !disabled(tab))
    const at = enabled.indexOf(current)
    const rtl = getComputedStyle(this).direction === "rtl"
    let next: number
    if (event.key === (rtl ? "ArrowLeft" : "ArrowRight"))
      next = (at + 1) % enabled.length
    else if (event.key === (rtl ? "ArrowRight" : "ArrowLeft"))
      next = (at - 1 + enabled.length) % enabled.length
    else if (event.key === "Home") next = 0
    else if (event.key === "End") next = enabled.length - 1
    else return
    event.preventDefault()
    const tab = enabled[next]
    if (tab) this.#select(tab)
  }

  #sync() {
    const tabs = this.tabs
    const selected =
      tabs.find((tab) => tab.getAttribute("value") === this.value) ??
      tabs.find((tab) => !disabled(tab))
    const value = selected?.getAttribute("value") ?? ""
    for (const [index, tab] of tabs.entries()) {
      tab.id ||= `${this.#id}-tab-${index}`
      tab.toggleAttribute("selected", tab === selected)
      tab.toggleAttribute("pill", this.pill)
      tab.setAttribute("aria-selected", String(tab === selected))
      tab.tabIndex = tab === selected ? 0 : -1
      if (disabled(tab)) tab.setAttribute("aria-disabled", "true")
      else tab.removeAttribute("aria-disabled")
    }
    for (const [index, panel] of this.panels.entries()) {
      panel.id ||= `${this.#id}-panel-${index}`
      const owner = tabs.find(
        (tab) => tab.getAttribute("value") === panel.getAttribute("value")
      )
      panel.hidden = panel.getAttribute("value") !== value
      if (!owner) continue
      owner.setAttribute("aria-controls", panel.id)
      panel.setAttribute("aria-labelledby", owner.id)
    }
  }

  protected override updated() {
    this.#sync()
  }

  override render() {
    return html`<div
        part="list"
        class="newt-tabs${this.pill ? " newt-tabs--pill" : ""}"
        role="tablist"
        aria-label=${this.label ?? nothing}
      >
        <slot name="tab" @slotchange=${() => this.#sync()}></slot>
      </div>
      <slot name="panel" @slotchange=${() => this.#sync()}></slot>`
  }
}

define("newt-tab", NewtTab)
define("newt-tab-panel", NewtTabPanel)
define("newt-tabs", NewtTabs)

declare global {
  interface HTMLElementTagNameMap {
    "newt-tabs": NewtTabs
    "newt-tab": NewtTab
    "newt-tab-panel": NewtTabPanel
  }
}
