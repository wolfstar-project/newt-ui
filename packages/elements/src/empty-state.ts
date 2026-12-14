import { html } from "lit"

import { defineStatic } from "./static"

import css from "../../cli/registry/html/components/empty-state.css?raw"

/** The `icon` slot, a `heading`, and the description as the content. */
export const NewtEmptyState = defineStatic({
  tag: "newt-empty-state",
  css: [css],
  display: "block",
  properties: { heading: {} },
  render: (el) =>
    html`<div part="empty-state" class="newt-empty-state">
      <div class="newt-empty-state__icon" aria-hidden="true" data-slot>
        <slot name="icon"></slot>
      </div>
      <div part="title" class="newt-empty-state__title">${el.heading}</div>
      <div part="description" class="newt-empty-state__desc" data-slot>
        <slot></slot>
      </div>
    </div>`,
})
