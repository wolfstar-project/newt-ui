import { html, nothing } from "lit"

import { defineStatic } from "./static"

import css from "../../cli/registry/html/components/v2-container.css?raw"

/** `<newt-v2-container accent="#5865f2">` */
export const NewtContainer = defineStatic({
  tag: "newt-v2-container",
  css: [css],
  display: "block",
  properties: { accent: {} },
  render: (el) =>
    html`<div
      part="container"
      class="newt-v2-container"
      style=${el.accent ? `--newt-v2-accent: ${el.accent}` : nothing}
    >
      <slot></slot>
    </div>`,
})
