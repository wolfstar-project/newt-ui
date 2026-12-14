import { css as litCss, html, nothing } from "lit"

import { define, sheet } from "./base"
import { NewtPanelElement } from "./panel"
import { defineStatic, fire, hostCss, rewrite } from "./static"

import css from "../../cli/registry/html/components/app-launcher.css?raw"

const shell = rewrite(css, [
  [".newt-app-launcher--sheet", ":host([sheet]) .newt-app-launcher"],
])

const items = rewrite(css, [
  [
    ".newt-app-launcher__item + .newt-app-launcher__item",
    ":host(:not(:first-of-type)) .newt-app-launcher__item",
  ],
  [
    ".newt-app-launcher__item--tile + .newt-app-launcher__item--tile",
    ".newt-app-launcher__item--tile",
  ],
])

/**
 * `<newt-app-launcher label="Apps">` with `<newt-app-section>`s. Typing in the
 * search field fires `search`; filtering is the application's. `expandable`
 * turns the grip into a button that toggles `expanded`.
 */
export class NewtAppLauncher extends NewtPanelElement {
  static override styles = [
    hostCss("block"),
    sheet(shell),
    litCss`:host { outline: none; }`,
  ]
  static override properties = {
    ...NewtPanelElement.properties,
    placeholder: { type: String },
    sheet: { type: Boolean, reflect: true },
    expandable: { type: Boolean },
    expanded: { type: Boolean, reflect: true },
  }
  static override events = ["close", "search", "toggle"]

  declare placeholder: string
  declare sheet: boolean
  declare expandable: boolean
  declare expanded: boolean

  constructor() {
    super()
    this.placeholder = "Search Apps & Commands"
    this.sheet = false
    this.expandable = false
    this.expanded = false
  }

  override render() {
    return html`<div part="launcher" class="newt-app-launcher">
      ${
        this.expandable
          ? html`<button
              type="button"
              class="newt-app-launcher__handle-button"
              aria-label="Resize"
              aria-expanded=${String(this.expanded)}
              @click=${() => {
                this.expanded = !this.expanded
                fire(this, "toggle", { expanded: this.expanded })
              }}
            >
              <span class="newt-app-launcher__handle"></span>
            </button>`
          : html`<div
              class="newt-app-launcher__handle"
              aria-hidden="true"
            ></div>`
      }
      <div class="newt-app-launcher__search">
        <div class="newt-app-launcher__search-field">
          <span class="newt-app-launcher__search-icon" aria-hidden="true"
            >⌕</span
          >
          <input
            class="newt-app-launcher__search-input"
            type="search"
            placeholder=${this.placeholder}
            aria-label=${this.placeholder}
            autocomplete="off"
            spellcheck="false"
            @input=${(event: Event) => {
              event.stopPropagation()
              if (event.target instanceof HTMLInputElement)
                fire(this, "search", { query: event.target.value })
            }}
          />
        </div>
      </div>
      <div class="newt-app-launcher__body"><slot></slot></div>
    </div>`
  }
}

/**
 * A titled block: `heading`, and `more` for a View More button. `layout` is
 * `stack` (rows on one surface), `grid` (tiles) or `recents`.
 */
export const NewtAppSection = defineStatic({
  tag: "newt-app-section",
  css: [css, ".newt-app-launcher__recents ::slotted(*){flex:none}"],
  display: "block",
  properties: {
    heading: {},
    more: { type: Boolean },
    layout: { values: ["stack", "grid", "recents"] as const },
  },
  events: ["more"],
  render: (el) => {
    const list =
      el.layout === "recents"
        ? "newt-app-launcher__recents"
        : el.layout === "grid"
          ? "newt-app-launcher__list newt-app-launcher__list--grid"
          : "newt-app-launcher__list"
    return html`<section
      part="section"
      class="newt-app-launcher__section"
      aria-label=${el.heading ?? nothing}
    >
      ${
        el.heading
          ? html`<div class="newt-app-launcher__section-header">
              <h2 class="newt-app-launcher__section-title">${el.heading}</h2>
              ${
                el.more
                  ? html`<button
                      type="button"
                      class="newt-app-launcher__view-more"
                      @click=${() => fire(el, "more")}
                    >
                      View More
                    </button>`
                  : nothing
              }
            </div>`
          : nothing
      }
      <div class=${list}><slot></slot></div>
    </section>`
  },
})

/**
 * An app: `name`, `description`, `value`, `promoted`, `tile`, `round`; slots
 * `icon` and `trailing`. Fires `select`.
 */
export const NewtAppItem = defineStatic({
  tag: "newt-app-item",
  css: [
    items,
    "::slotted([slot=icon]){inline-size:100%;block-size:100%;object-fit:cover}",
  ],
  display: "block",
  properties: {
    name: {},
    description: {},
    value: {},
    promoted: { type: Boolean },
    tile: { type: Boolean },
    round: { type: Boolean },
  },
  events: ["select"],
  render: (el) =>
    html`<div
      part="item"
      class="newt-app-launcher__item${el.tile ? " newt-app-launcher__item--tile" : ""}"
    >
      <button
        type="button"
        class="newt-app-launcher__item-action"
        @click=${() => fire(el, "select", { value: el.value ?? el.name })}
      >
        <span
          class="newt-app-launcher__item-icon${
            el.round ? " newt-app-launcher__item-icon--round" : ""
          }"
          aria-hidden="true"
          ><slot name="icon"></slot
        ></span>
        <span class="newt-app-launcher__item-body">
          <span class="newt-app-launcher__item-title">
            <span class="newt-app-launcher__item-name">${el.name}</span>
            ${
              el.promoted
                ? html`<span class="newt-app-launcher__item-promoted"
                    >Promoted</span
                  >`
                : nothing
            }
          </span>
          ${
            el.description
              ? html`<span class="newt-app-launcher__item-description"
                  >${el.description}</span
                >`
              : nothing
          }
        </span>
      </button>
      <span class="newt-app-launcher__item-trailing"
        ><slot name="trailing"></slot
      ></span>
    </div>`,
})

/** A recently used app as a tile: `label`, its image as content. */
export const NewtAppRecent = defineStatic({
  tag: "newt-app-recent",
  css: [
    css,
    "::slotted(img){inline-size:100%;block-size:100%;object-fit:cover}",
  ],
  display: "inline-flex",
  properties: { label: {} },
  render: (el) =>
    html`<button
      part="button"
      type="button"
      class="newt-app-launcher__recent"
      aria-label=${el.label ?? nothing}
    >
      <slot></slot>
    </button>`,
})

define("newt-app-launcher", NewtAppLauncher)

declare global {
  interface HTMLElementTagNameMap {
    "newt-app-launcher": NewtAppLauncher
  }
}
