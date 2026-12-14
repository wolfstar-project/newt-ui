import { html } from "lit"

import { defineStatic, rewrite } from "./static"

import css from "../../cli/registry/html/components/message-list.css?raw"

const list = rewrite(css, [
  [
    ".newt-message-list .newt-message-group",
    ".newt-message-list ::slotted(newt-message-group)",
  ],
])

/** A live log of `<newt-message-group>`s; `label` names it. */
export const NewtMessageList = defineStatic({
  tag: "newt-message-list",
  css: [list],
  display: "block",
  properties: { label: {} },
  render: (el) =>
    html`<div
      part="list"
      class="newt-message-list"
      role="log"
      aria-live="polite"
      aria-relevant="additions text"
      aria-label=${el.label ?? "Messages"}
    >
      <slot></slot>
    </div>`,
})
