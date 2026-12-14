import { css as litCss, html, nothing } from "lit"

import { define, part, sheet } from "./base"
import type { ElementMeta } from "./base"
import { NewtDialogElement } from "./modal"
import { fire } from "./static"

import css from "../../cli/registry/html/components/command-palette.css?raw"

/** A row of a `<newt-command-palette>`; its text is the label. */
export class NewtPaletteItem extends HTMLElement {
  static meta: ElementMeta = {
    attributes: ["value", "prefix-text", "description", "shortcut", "keywords"],
  }
}

/** A headed group of rows: `label`. */
export class NewtPaletteGroup extends HTMLElement {
  static meta: ElementMeta = { attributes: ["label"] }
}

const text = (element: Element) => element.textContent?.trim() ?? ""
const attr = (element: Element, name: string) =>
  element.getAttribute(name) ?? ""

/**
 * `<newt-command-palette label="Quick switcher">` over groups of
 * `<newt-palette-item value prefix-text description shortcut keywords>`.
 * Typing filters, arrows move, Enter or a click fires `select` and closes.
 */
export class NewtCommandPalette extends NewtDialogElement {
  static override styles = [
    sheet(css),
    litCss`
      *, *::before, *::after { box-sizing: border-box; }
      :host { display: contents; }
      .newt-command-palette:not([open]) { display: none; }
    `,
  ]
  static override properties = {
    ...NewtDialogElement.properties,
    placeholder: { type: String },
    emptyText: { type: String, attribute: "empty-text" },
    query: { state: true },
    active: { state: true },
  }
  static override events = ["close", "select"]

  declare placeholder: string
  declare emptyText: string
  declare query: string
  declare active: number

  protected readonly panelSelector = "dialog"

  #observer = new MutationObserver(() => this.requestUpdate())

  constructor() {
    super()
    this.placeholder = "Where would you like to go?"
    this.emptyText = "No results"
    this.query = ""
    this.active = 0
    this.addEventListener("close", () => {
      this.query = ""
      this.active = 0
    })
  }

  override connectedCallback() {
    super.connectedCallback()
    this.#observer.observe(this, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
    })
  }

  override disconnectedCallback() {
    super.disconnectedCallback()
    this.#observer.disconnect()
  }

  /** The groups left by the query, with the rows numbered across them. */
  get #results() {
    const query = this.query.trim().toLowerCase()
    let index = 0
    const groups = [...this.querySelectorAll("newt-palette-group")].map(
      (group) => ({
        label: attr(group, "label"),
        rows: [...group.querySelectorAll("newt-palette-item")]
          .filter((item) =>
            [text(item), attr(item, "description"), attr(item, "keywords")]
              .join(" ")
              .toLowerCase()
              .includes(query)
          )
          .map((item) => ({ item, index: index++ })),
      })
    )
    return {
      groups: groups.filter((group) => group.rows.length),
      items: groups.flatMap((group) => group.rows.map((row) => row.item)),
    }
  }

  #select(item: Element | undefined) {
    if (!item) return
    const value = item.getAttribute("value") ?? text(item)
    if (fire(this, "select", { value })) this.close()
  }

  #onKeyDown = (event: KeyboardEvent) => {
    // While an input method is composing, Enter confirms a candidate.
    if (event.isComposing) return
    const { items } = this.#results
    if (event.key === "Enter") {
      event.preventDefault()
      return this.#select(items[this.active])
    }
    const step =
      event.key === "ArrowDown" ? 1 : event.key === "ArrowUp" ? -1 : 0
    if (!step || !items.length) return
    event.preventDefault()
    this.active = (this.active + step + items.length) % items.length
  }

  protected override updated(changed: Map<PropertyKey, unknown>) {
    super.updated(changed)
    const root = this.shadowRoot!
    if (changed.has("open") && this.open)
      part(root, "input", HTMLInputElement).focus()
    root
      .querySelector('[aria-selected="true"]')
      ?.scrollIntoView?.({ block: "nearest" })
  }

  override render() {
    const { groups, items } = this.#results
    return html`<dialog
      part="dialog"
      class="newt-command-palette"
      aria-label=${this.label || "Command palette"}
      @cancel=${this.onCancel}
      @click=${this.onOverlayClick}
    >
      <input
        class="newt-command-palette__input"
        type="text"
        role="combobox"
        aria-expanded="true"
        aria-controls="list"
        aria-autocomplete="list"
        aria-activedescendant=${items.length ? `option-${this.active}` : nothing}
        aria-label=${this.placeholder}
        placeholder=${this.placeholder}
        autocomplete="off"
        spellcheck="false"
        .value=${this.query}
        @input=${(event: Event) => {
          event.stopPropagation()
          if (event.target instanceof HTMLInputElement)
            this.query = event.target.value
          this.active = 0
        }}
        @keydown=${this.#onKeyDown}
      />
      <div
        class="newt-command-palette__list"
        id="list"
        role="listbox"
        aria-label="Results"
      >
        ${groups.map(
          (group, at) =>
            html`<div
              class="newt-command-palette__group"
              role="group"
              aria-labelledby="group-${at}"
            >
              <div class="newt-command-palette__heading" id="group-${at}">
                ${group.label}
              </div>
              ${group.rows.map(
                ({ item, index }) =>
                  html`<div
                    class="newt-command-palette__option"
                    id="option-${index}"
                    role="option"
                    aria-selected=${String(index === this.active)}
                    @click=${() => this.#select(item)}
                  >
                    <span
                      class="newt-command-palette__prefix"
                      aria-hidden="true"
                      >${attr(item, "prefix-text")}</span
                    >
                    <span class="newt-command-palette__label"
                      >${text(item)}</span
                    >
                    <span class="newt-command-palette__description"
                      >${attr(item, "description")}</span
                    >
                    ${
                      item.hasAttribute("shortcut")
                        ? html`<kbd class="newt-command-palette__shortcut"
                            >${attr(item, "shortcut")}</kbd
                          >`
                        : nothing
                    }
                  </div>`
              )}
            </div>`
        )}
      </div>
      ${
        items.length
          ? nothing
          : html`<div class="newt-command-palette__empty" role="status">
              ${this.emptyText}
            </div>`
      }
      <div class="newt-command-palette__footer" part="footer">
        <span><kbd>↑</kbd><kbd>↓</kbd> to move</span>
        <span><kbd>↵</kbd> to select</span>
        <span><kbd>esc</kbd> to close</span>
      </div>
    </dialog>`
  }
}

define("newt-command-palette", NewtCommandPalette)
define("newt-palette-item", NewtPaletteItem)
define("newt-palette-group", NewtPaletteGroup)

declare global {
  interface HTMLElementTagNameMap {
    "newt-command-palette": NewtCommandPalette
    "newt-palette-item": NewtPaletteItem
    "newt-palette-group": NewtPaletteGroup
  }
}
