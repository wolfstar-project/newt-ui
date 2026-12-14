import { css as litCss, html, nothing, svg } from "lit"

import { NewtElement, define, sheet } from "./base"
import { fire, hostCss, rewrite } from "./static"

import css from "../../cli/registry/html/components/tree.css?raw"

const itemCss = rewrite(css, [
  [
    ".newt-tree__item:focus-visible",
    ":host(:focus-visible) > .newt-tree__item",
  ],
  ["[aria-level=", "[data-level="],
  ["[aria-expanded=", "[data-expanded="],
  ["[aria-selected=", "[data-selected="],
])

const chevron = svg`<path
  d="m6 4 4 4-4 4"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
/>`

/**
 * A row of a `<newt-tree>`: `value`, `prefix-text`, `badge`, `expanded`.
 * Nest rows to make branches; the text that is not a row is the label.
 */
export class NewtTreeItem extends NewtElement {
  static override styles = [
    hostCss("block"),
    sheet(itemCss),
    litCss`
      :host { outline: none; }
      .newt-tree__item { list-style: none; }
    `,
  ]
  static override properties = {
    value: { type: String },
    prefixText: { type: String, attribute: "prefix-text" },
    badge: { type: String },
    expanded: { type: Boolean, reflect: true },
    selected: { type: Boolean, reflect: true },
    level: { state: true },
    branch: { state: true },
  }

  declare value: string
  declare prefixText: string
  declare badge: string
  declare expanded: boolean
  declare selected: boolean
  declare level: number
  declare branch: boolean

  constructor() {
    super()
    this.value = ""
    this.prefixText = ""
    this.badge = ""
    this.expanded = false
    this.selected = false
    this.level = 1
    this.branch = false
  }

  get branches() {
    return [...this.querySelectorAll<NewtTreeItem>(":scope > newt-tree-item")]
  }

  get label() {
    return [...this.childNodes]
      .filter((node) => !(node instanceof Element))
      .map((node) => node.textContent)
      .join("")
      .trim()
  }

  override connectedCallback() {
    super.connectedCallback()
    this.setAttribute("role", "treeitem")
    this.tabIndex = -1
    let level = 1
    let parent = this.parentElement
    while (parent?.localName === "newt-tree-item") {
      level += 1
      parent = parent.parentElement
    }
    this.level = level
    this.slot = level > 1 ? "items" : ""
  }

  protected override updated() {
    this.branch = this.branches.length > 0
    this.setAttribute("aria-level", String(this.level))
    this.setAttribute("aria-label", this.label)
    if (this.branch) {
      this.setAttribute("aria-expanded", String(this.expanded))
      this.removeAttribute("aria-selected")
    } else {
      this.removeAttribute("aria-expanded")
      this.setAttribute("aria-selected", String(this.selected))
    }
  }

  override render() {
    return html`<div
        part="row"
        class="newt-tree__item${this.branch ? " newt-tree__item--branch" : ""}"
        data-level=${this.level}
        data-expanded=${this.branch ? String(this.expanded) : nothing}
        data-selected=${String(this.selected)}
      >
        ${
          this.branch
            ? html`<svg
                class="newt-tree__chevron"
                viewBox="0 0 16 16"
                aria-hidden="true"
              >
                ${chevron}
              </svg>`
            : nothing
        }
        ${
          this.prefixText
            ? html`<span class="newt-tree__prefix" aria-hidden="true"
                >${this.prefixText}</span
              >`
            : nothing
        }
        <span class="newt-tree__label"
          ><slot @slotchange=${() => this.requestUpdate()}></slot
        ></span>
        ${this.badge ? html`<span class="newt-tree__badge">${this.badge}</span>` : nothing}
      </div>
      <div role="group" ?hidden=${!this.expanded}>
        <slot name="items" @slotchange=${() => this.requestUpdate()}></slot>
      </div>`
  }
}

/**
 * `<newt-tree label="Channels">` of `<newt-tree-item>`s. One tab stop; arrows,
 * Home, End, Enter and Space. Selecting a leaf fires `change`.
 */
export class NewtTree extends NewtElement {
  static override styles = [hostCss("block"), sheet(css)]
  static override properties = {
    value: { type: String },
    label: { type: String },
  }
  static events = ["change"]

  declare value: string
  declare label: string | undefined

  constructor() {
    super()
    this.value = ""
    this.addEventListener("click", (event) => {
      const item = this.#item(event)
      if (!item) return
      this.#focus(item)
      this.#activate(item)
    })
    this.addEventListener("keydown", (event) => this.#onKeyDown(event))
  }

  get items() {
    return [...this.querySelectorAll<NewtTreeItem>("newt-tree-item")]
  }

  /** The rows whose branches are all open. */
  get visible() {
    return this.items.filter((item) => {
      let parent = item.parentElement
      while (parent && parent !== this) {
        if (!parent.hasAttribute("expanded")) return false
        parent = parent.parentElement
      }
      return true
    })
  }

  #item(event: Event) {
    return event
      .composedPath()
      .find((node): node is NewtTreeItem => node instanceof NewtTreeItem)
  }

  #focus(item: NewtTreeItem | undefined) {
    if (!item) return
    for (const each of this.items) each.tabIndex = each === item ? 0 : -1
    item.focus()
  }

  #activate(item: NewtTreeItem) {
    if (item.branches.length) {
      item.expanded = !item.expanded
      return
    }
    this.value = item.value
    this.#sync()
    fire(this, "change", { value: item.value })
  }

  #onKeyDown(event: KeyboardEvent) {
    const item = this.#item(event)
    if (!item) return
    const rows = this.visible
    const index = rows.indexOf(item)
    const forward = getComputedStyle(this).direction === "rtl" ? -1 : 1
    const horizontal =
      event.key === "ArrowRight"
        ? forward
        : event.key === "ArrowLeft"
          ? -forward
          : 0
    const branch = item.branches.length > 0
    if (event.key === "ArrowDown") this.#focus(rows[index + 1])
    else if (event.key === "ArrowUp") this.#focus(rows[index - 1])
    else if (event.key === "Home") this.#focus(rows[0])
    else if (event.key === "End") this.#focus(rows.at(-1))
    else if (event.key === "Enter" || event.key === " ") this.#activate(item)
    else if (horizontal === 1) {
      if (branch && !item.expanded) item.expanded = true
      else if (branch) this.#focus(rows[index + 1])
    } else if (horizontal === -1) {
      if (branch && item.expanded) item.expanded = false
      else if (item.parentElement instanceof NewtTreeItem)
        this.#focus(item.parentElement)
    } else return
    event.preventDefault()
  }

  #sync() {
    const items = this.items
    for (const item of items)
      item.selected = Boolean(this.value) && item.value === this.value
    if (items.some((item) => item.tabIndex === 0)) return
    const first = items.find((item) => item.selected) ?? items[0]
    if (first) first.tabIndex = 0
  }

  protected override updated() {
    this.#sync()
  }

  override render() {
    return html`<div
      part="tree"
      class="newt-tree"
      role="tree"
      aria-label=${this.label ?? nothing}
    >
      <slot @slotchange=${() => this.#sync()}></slot>
    </div>`
  }
}

define("newt-tree-item", NewtTreeItem)
define("newt-tree", NewtTree)

declare global {
  interface HTMLElementTagNameMap {
    "newt-tree": NewtTree
    "newt-tree-item": NewtTreeItem
  }
}
