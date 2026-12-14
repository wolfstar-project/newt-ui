import { html, nothing } from "lit"

import { defineStatic } from "./static"

import css from "../../cli/registry/html/components/dropdown.css?raw"

/**
 * An entry of a `newt-dropdown` or `newt-context-menu`: `value`,
 * `description`, `shortcut`, `danger`, `disabled`, an `icon` slot.
 */
export const NewtMenuItem = defineStatic({
  tag: "newt-menu-item",
  css: [
    css,
    ":host{display:block;outline:none}.newt-dropdown__item{inline-size:100%}:host(:focus) .newt-dropdown__item{background:var(--newt-brand);color:#fff}:host([danger]) .newt-dropdown__label{color:var(--newt-danger)}:host([danger]:focus) .newt-dropdown__item{background:var(--newt-danger)}:host([danger]:focus) .newt-dropdown__label{color:#fff}:host([disabled]){opacity:.5;pointer-events:none}",
  ],
  display: "block",
  role: "menuitem",
  properties: {
    value: {},
    description: {},
    shortcut: {},
    danger: { type: Boolean },
    disabled: { type: Boolean },
  },
  render: (el) => {
    el.tabIndex = -1
    el.ariaDisabled = el.disabled ? "true" : null
    return html`<div part="item" class="newt-dropdown__item">
      <span class="newt-dropdown__icon" aria-hidden="true" data-slot
        ><slot name="icon"></slot
      ></span>
      <div style="flex: 1">
        <div class="newt-dropdown__label"><slot></slot></div>
        ${el.description ? html`<div class="newt-dropdown__desc">${el.description}</div>` : nothing}
      </div>
      ${el.shortcut ? html`<span class="newt-dropdown__desc">${el.shortcut}</span>` : nothing}
    </div>`
  },
})

/** A rule between groups of entries. */
export const NewtMenuSeparator = defineStatic({
  tag: "newt-menu-separator",
  css: [css],
  display: "block",
  role: "separator",
  render: () => html`<div class="newt-dropdown__divider"></div>`,
})
