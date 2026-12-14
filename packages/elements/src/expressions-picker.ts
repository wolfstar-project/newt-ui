import { css as litCss, html, nothing } from "lit"

import { NewtElement, define, part, sheet } from "./base"
import { sectionsFor, valueOf } from "./expressions-data"
import type {
  ExpressionCategory,
  ExpressionItem,
  ExpressionKind,
  ExpressionSection,
} from "./expressions-data"
import { fire, hostCss } from "./static"

import css from "../../cli/registry/html/components/expressions-picker.css?raw"

const KINDS = [
  ["gif", "GIFs"],
  ["sticker", "Stickers"],
  ["emoji", "Emoji"],
] as const
const TONES = ["👋", "👋🏻", "👋🏼", "👋🏽", "👋🏾", "👋🏿"]
const TONE_NAMES = [
  "Default skin tone",
  "Light skin tone",
  "Medium-light skin tone",
  "Medium skin tone",
  "Medium-dark skin tone",
  "Dark skin tone",
]
const RECENT_LIMIT = 18

/** The cell one row above or below, the closest one horizontally. */
function vertical(cells: HTMLElement[], index: number, step: 1 | -1) {
  const from = cells[index]?.getBoundingClientRect()
  if (!from) return undefined
  let rowTop: number | undefined
  let best: HTMLElement | undefined
  let distance = Number.POSITIVE_INFINITY
  for (let at = index + step; at >= 0 && at < cells.length; at += step) {
    const box = cells[at]!.getBoundingClientRect()
    if (Math.abs(box.top - from.top) < 4) continue
    rowTop ??= box.top
    if (Math.abs(box.top - rowTop) >= 4) break
    if (Math.abs(box.left - from.left) >= distance) continue
    distance = Math.abs(box.left - from.left)
    best = cells[at]
  }
  return best
}

const art = (item: ExpressionItem, tone: number) => {
  if (item.src)
    return html`<img
      class="newt-expressions-picker__image"
      src=${item.src}
      alt=""
      loading="lazy"
    />`
  return item.kind === "emoji"
    ? html`<span class="newt-expressions-picker__glyph" aria-hidden="true"
        >${valueOf(item, tone)}</span
      >`
    : html`<span class="newt-expressions-picker__media-label" aria-hidden="true"
        >${item.label}</span
      >`
}

/**
 * GIFs, stickers and emoji behind one trigger. Data comes from the `items`,
 * `categories` and `recent` properties, or from a child
 * `<script type="application/json">` with the same keys. Fires `select` with
 * `{ item, value, recent }`.
 */
export class NewtExpressionsPicker extends NewtElement {
  static override shadowRootOptions = {
    ...NewtElement.shadowRootOptions,
    delegatesFocus: true,
  }
  static override styles = [
    hostCss("inline-block"),
    sheet(css),
    litCss`dialog:not([open]) { display: none; }`,
  ]
  static override properties = {
    items: { attribute: false },
    categories: { attribute: false },
    recent: { attribute: false },
    current: { type: String },
    label: { type: String },
    disabled: { type: Boolean, reflect: true },
    kind: { state: true },
    query: { state: true },
    tone: { state: true },
    tones: { state: true },
    hovered: { state: true },
    open: { state: true },
  }
  static events = ["select"]

  declare items: readonly ExpressionItem[]
  declare categories: readonly ExpressionCategory[]
  declare recent: readonly string[]
  declare current: string
  declare label: string
  declare disabled: boolean
  declare kind: ExpressionKind
  declare query: string
  declare tone: number
  declare tones: boolean
  declare hovered: ExpressionItem | undefined
  declare open: boolean

  constructor() {
    super()
    this.items = []
    this.categories = []
    this.recent = []
    this.current = ""
    this.label = "Choose an expression"
    this.disabled = false
    this.kind = "emoji"
    this.query = ""
    this.tone = 0
    this.tones = false
    this.open = false
  }

  override connectedCallback() {
    super.connectedCallback()
    const source = this.querySelector(
      ':scope > script[type="application/json"]'
    )
    if (!source || this.items.length) return
    const data: {
      items?: ExpressionItem[]
      categories?: ExpressionCategory[]
      recent?: string[]
    } = JSON.parse(source.textContent || "{}")
    this.items = data.items ?? []
    this.categories = data.categories ?? []
    this.recent = data.recent ?? []
  }

  get #dialog() {
    return part(this.shadowRoot!, "dialog", HTMLDialogElement)
  }

  async show() {
    if (this.disabled) return
    this.query = ""
    this.hovered = undefined
    this.tones = false
    this.open = true
    await this.updateComplete
    this.#dialog.showModal()
    part(this.shadowRoot!, "input", HTMLInputElement).focus()
  }

  hide() {
    this.#dialog.close()
  }

  #onClose = () => {
    this.open = false
    this.shadowRoot!.querySelector<HTMLElement>(
      ".newt-expressions-picker__trigger"
    )?.focus()
  }

  #choose(item: ExpressionItem) {
    if (this.disabled || item.disabled) return
    const value = valueOf(item, this.tone)
    this.recent = [
      item.id,
      ...this.recent.filter((id) => id !== item.id),
    ].slice(0, RECENT_LIMIT)
    this.current = value
    this.hide()
    fire(this, "select", { item, value, recent: [...this.recent] })
  }

  get #cells() {
    return [
      ...this.shadowRoot!.querySelectorAll<HTMLButtonElement>(
        "[data-cell]:not(:disabled)"
      ),
    ]
  }

  #onGridKeyDown = (event: KeyboardEvent) => {
    const cells = this.#cells
    const index = cells.findIndex((cell) => cell === event.target)
    if (index < 0) return
    const rtl = getComputedStyle(this).direction === "rtl"
    let next: HTMLElement | undefined
    if (event.key === (rtl ? "ArrowLeft" : "ArrowRight"))
      next = cells[index + 1]
    else if (event.key === (rtl ? "ArrowRight" : "ArrowLeft"))
      next = cells[index - 1]
    else if (event.key === "Home") next = cells[0]
    else if (event.key === "End") next = cells.at(-1)
    else if (event.key === "ArrowDown") next = vertical(cells, index, 1)
    else if (event.key === "ArrowUp") next = vertical(cells, index, -1)
    if (!next) return
    event.preventDefault()
    for (const cell of cells) cell.tabIndex = cell === next ? 0 : -1
    next.focus()
  }

  #onTabKeyDown(event: KeyboardEvent, index: number) {
    const rtl = getComputedStyle(this).direction === "rtl"
    let next: number
    if (event.key === "Home") next = 0
    else if (event.key === "End") next = KINDS.length - 1
    else if (event.key === (rtl ? "ArrowLeft" : "ArrowRight"))
      next = (index + 1) % KINDS.length
    else if (event.key === (rtl ? "ArrowRight" : "ArrowLeft"))
      next = (index + KINDS.length - 1) % KINDS.length
    else return
    event.preventDefault()
    this.kind = KINDS[next]![0]
    this.shadowRoot!.querySelectorAll<HTMLElement>('[role="tab"]')[
      next
    ]?.focus()
  }

  #section(section: ExpressionSection, first: boolean) {
    return html`<section data-section=${section.key}>
      <h3 class="newt-expressions-picker__title">
        <span class="newt-expressions-picker__title-text"
          >${section.label}</span
        >
      </h3>
      <div
        class="newt-expressions-picker__grid${
          this.kind === "emoji" ? "" : " newt-expressions-picker__grid--media"
        }"
      >
        ${section.items.map(
          (item, index) =>
            html`<button
              type="button"
              class="newt-expressions-picker__cell"
              data-cell
              tabindex=${first && index === 0 ? "0" : "-1"}
              aria-label=${item.disabled ? `${item.label}, unavailable` : item.label}
              aria-pressed=${String(
                Boolean(this.current) &&
                  (item.value === this.current ||
                    Boolean(item.skins?.includes(this.current)))
              )}
              ?disabled=${item.disabled}
              @mouseenter=${() => (this.hovered = item)}
              @focus=${() => (this.hovered = item)}
              @click=${() => this.#choose(item)}
            >
              ${art(item, this.tone)}
            </button>`
        )}
      </div>
    </section>`
  }

  #toneMenu() {
    return html`<div class="newt-expressions-picker__tone">
      <button
        type="button"
        class="newt-expressions-picker__control newt-expressions-picker__tone-button"
        aria-expanded=${String(this.tones)}
        aria-label="Skin tone: ${TONE_NAMES[this.tone]}"
        @click=${() => (this.tones = !this.tones)}
      >
        <span aria-hidden="true" class="newt-expressions-picker__glyph"
          >${TONES[this.tone]}</span
        >
      </button>
      <div
        class="newt-expressions-picker__tones"
        role="group"
        aria-label="Skin tone"
        ?hidden=${!this.tones}
      >
        ${TONES.map(
          (sample, index) =>
            html`<button
              type="button"
              class="newt-expressions-picker__control"
              aria-label=${TONE_NAMES[index] ?? ""}
              aria-pressed=${String(this.tone === index)}
              @click=${() => {
                this.tone = index
                this.tones = false
              }}
            >
              <span aria-hidden="true" class="newt-expressions-picker__glyph"
                >${sample}</span
              >
            </button>`
        )}
      </div>
    </div>`
  }

  override render() {
    const sections = this.open
      ? sectionsFor(
          this.items,
          this.categories,
          this.recent,
          this.kind,
          this.query
        )
      : []
    const count = sections.reduce((sum, each) => sum + each.items.length, 0)
    const searching = Boolean(this.query.trim())
    return html`<div part="root" class="newt-expressions-picker">
      <button
        part="trigger"
        type="button"
        class="newt-expressions-picker__trigger"
        aria-haspopup="dialog"
        aria-expanded=${String(this.open)}
        ?disabled=${this.disabled}
        @click=${() => void this.show()}
      >
        <slot name="trigger">${this.label}</slot>
      </button>
      <dialog
        part="dialog"
        class="newt-expressions-picker__panel"
        aria-label=${this.label}
        @close=${this.#onClose}
        @click=${(event: Event) => {
          // The panel fills the dialog, so only the backdrop targets it.
          if (event.target === event.currentTarget) this.hide()
        }}
      >
        <div class="newt-expressions-picker__header">
          <div
            role="tablist"
            aria-label="Expression type"
            class="newt-expressions-picker__tabs"
          >
            ${KINDS.map(
              ([kind, name], index) =>
                html`<button
                  type="button"
                  role="tab"
                  class="newt-expressions-picker__control"
                  aria-controls="panel"
                  aria-selected=${String(kind === this.kind)}
                  tabindex=${kind === this.kind ? "0" : "-1"}
                  @click=${() => (this.kind = kind)}
                  @keydown=${(event: KeyboardEvent) => this.#onTabKeyDown(event, index)}
                >
                  ${name}
                </button>`
            )}
          </div>
        </div>
        <div class="newt-expressions-picker__toolbar">
          <div class="newt-expressions-picker__search-field">
            <input
              type="text"
              class="newt-expressions-picker__search"
              autocomplete="off"
              spellcheck="false"
              aria-label="Search expressions"
              placeholder="Search by name or keyword"
              .value=${this.query}
              @input=${(event: Event) => {
                event.stopPropagation()
                if (event.target instanceof HTMLInputElement)
                  this.query = event.target.value
                this.hovered = undefined
              }}
              @keydown=${(event: KeyboardEvent) => {
                if (event.key !== "ArrowDown") return
                event.preventDefault()
                this.#cells[0]?.focus()
              }}
            />
          </div>
          ${this.kind === "emoji" ? this.#toneMenu() : nothing}
        </div>
        <div
          class="newt-expressions-picker__body"
          id="panel"
          role="tabpanel"
          aria-label=${this.kind}
        >
          <div
            class="newt-expressions-picker__scroll"
            @keydown=${this.#onGridKeyDown}
          >
            ${sections.map((section, index) => this.#section(section, index === 0))}
            ${
              sections.length
                ? nothing
                : html`<div
                    class="newt-expressions-picker__empty"
                    role="status"
                  >
                    <p class="newt-expressions-picker__empty-title">
                      ${searching ? "No expressions match your search." : "Nothing here yet."}
                    </p>
                    <p>
                      ${searching ? "Try another word or another tab." : "Try another tab."}
                    </p>
                  </div>`
            }
            <p class="newt-expressions-picker__sr-only" role="status">
              ${searching && count ? (count === 1 ? "1 result" : `${count} results`) : ""}
            </p>
          </div>
        </div>
        <div class="newt-expressions-picker__footer">
          ${
            this.hovered
              ? html`<span
                    class="newt-expressions-picker__preview"
                    aria-hidden="true"
                    >${art(this.hovered, this.tone)}</span
                  ><span class="newt-expressions-picker__preview-text"
                    ><span class="newt-expressions-picker__shortcode"
                      >${this.hovered.label}</span
                    ></span
                  >`
              : html`<span class="newt-expressions-picker__hint"
                  >Hover or focus an expression to preview it.</span
                >`
          }
        </div>
      </dialog>
    </div>`
  }
}

define("newt-expressions-picker", NewtExpressionsPicker)

declare global {
  interface HTMLElementTagNameMap {
    "newt-expressions-picker": NewtExpressionsPicker
  }
}
