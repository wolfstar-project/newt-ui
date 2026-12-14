import { html } from "lit"

import { defineStatic, rewrite } from "./static"

import css from "../../cli/registry/html/components/action-row.css?raw"

const row = rewrite(css, [
  [
    ".newt-action-row + .newt-action-row",
    ":host(:not(:first-of-type)) .newt-action-row",
  ],
])

/** A row of `<newt-button>`s. */
export const NewtActionRow = defineStatic({
  tag: "newt-action-row",
  css: [row],
  display: "block",
  render: () =>
    html`<div part="row" class="newt-action-row" role="group">
      <slot></slot>
    </div>`,
})
