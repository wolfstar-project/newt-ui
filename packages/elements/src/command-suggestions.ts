import { css as litCss, html, nothing } from "lit"

import { NewtElement, define, sheet } from "./base"
import { defineStatic, fire, hostCss, rewrite } from "./static"

import css from "../../cli/registry/html/components/slash-command-suggestions.css?raw"

const rail = rewrite(css, [
  [
    '.newt-slash-suggestions__rail-item[data-state="active"]',
    ".newt-slash-suggestions__rail-item[aria-pressed=true]",
  ],
])

/** A command: `name`, `description`, `app`, `disabled`; an `icon` slot. */
export const NewtCommandSuggestion = defineStatic({
  tag: "newt-command-suggestion",
  css: [
    css,
    ":host([data-active]) .newt-slash-suggestions__option{background:var(--newt-bg-hover)}",
  ],
  display: "block",
  role: "option",
  properties: {
    name: {},
    description: {},
    app: {},
    disabled: { type: Boolean },
  },
  render: (el) => {
    el.ariaDisabled = el.disabled ? "true" : null
    return html`<div
      part="option"
      class="newt-slash-suggestions__option"
      aria-disabled=${el.disabled ? "true" : nothing}
    >
      <span class="newt-slash-suggestions__app-icon" aria-hidden="true"
        ><slot name="icon"></slot
      ></span>
      <span class="newt-slash-suggestions__option-body">
        <span class="newt-slash-suggestions__option-name"
          ><span class="newt-slash-suggestions__option-slash">/</span
          >${el.name}</span
        >
        <span class="newt-slash-suggestions__option-description"
          >${el.description}</span
        >
      </span>
      <span class="newt-slash-suggestions__option-app">${el.app}</span>
    </div>`
  },
})

/** An app filter in the rail: `label`, `pressed`, its icon as content. */
export const NewtCommandFilter = defineStatic({
  tag: "newt-command-filter",
  css: [rail],
  display: "inline-flex",
  properties: { label: {}, value: {}, pressed: { type: Boolean } },
  events: ["filter"],
  render: (el) =>
    html`<button
      part="button"
      type="button"
      class="newt-slash-suggestions__rail-item"
      aria-label=${el.label ?? nothing}
      aria-pressed=${String(el.pressed)}
      @click=${() => fire(el, "filter", { value: el.value ?? el.label })}
    >
      <slot></slot>
    </button>`,
})

/**
 * The list a `/` opens. Rows are `<newt-command-suggestion>`s, filters go in
 * the `rail` slot. Arrows and Enter work while focused; a composer that keeps
 * focus drives it with `move()` and `choose()`. Fires `select`.
 */
export class NewtCommandSuggestions extends NewtElement {
  static override styles = [
    hostCss("block"),
    sheet(css),
    litCss`.newt-slash-suggestions__list { overflow-y: auto; }`,
  ]
  static override properties = {
    heading: { type: String },
    label: { type: String },
  }
  static events = ["select"]

  declare heading: string
  declare label: string

  #active = 0

  constructor() {
    super()
    this.heading = ""
    this.label = "Slash commands"
    this.addEventListener("keydown", (event) => {
      if (event.key === "ArrowDown") this.move(1)
      else if (event.key === "ArrowUp") this.move(-1)
      else if (event.key === "Enter") this.choose()
      else return
      event.preventDefault()
    })
    this.addEventListener("click", (event) => {
      const row =
        event.target instanceof Element
          ? event.target.closest("newt-command-suggestion")
          : null
      if (row) this.choose(row)
    })
  }

  get options() {
    return [
      ...this.querySelectorAll(
        "newt-command-suggestion:not([disabled]):not([hidden])"
      ),
    ]
  }

  move(step: 1 | -1) {
    const options = this.options
    if (!options.length) return
    this.#active = (this.#active + step + options.length) % options.length
    this.#sync()
    options[this.#active]?.scrollIntoView?.({ block: "nearest" })
  }

  choose(row = this.options[this.#active]) {
    if (!row || row.hasAttribute("disabled")) return
    fire(this, "select", { value: row.getAttribute("name") })
  }

  #sync() {
    const options = this.options
    this.#active = Math.min(this.#active, Math.max(0, options.length - 1))
    for (const [index, row] of options.entries()) {
      row.toggleAttribute("data-active", index === this.#active)
      row.setAttribute("aria-selected", String(index === this.#active))
    }
  }

  override render() {
    return html`<div part="root" class="newt-slash-suggestions">
      <nav
        class="newt-slash-suggestions__rail"
        aria-label="Filter commands by app"
      >
        <slot name="rail"></slot>
      </nav>
      <div
        class="newt-slash-suggestions__list"
        role="listbox"
        tabindex="0"
        aria-label=${this.label}
      >
        ${
          this.heading
            ? html`<p
                class="newt-slash-suggestions__header"
                role="presentation"
              >
                ${this.heading}
              </p>`
            : nothing
        }
        <slot @slotchange=${() => this.#sync()}></slot>
      </div>
    </div>`
  }
}

define("newt-command-suggestions", NewtCommandSuggestions)

declare global {
  interface HTMLElementTagNameMap {
    "newt-command-suggestions": NewtCommandSuggestions
  }
}
