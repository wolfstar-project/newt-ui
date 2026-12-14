import { html } from "lit"

import { oneOf } from "./base"
import { bem, defineStatic } from "./static"

import css from "../../cli/registry/html/components/divider.css?raw"

const SIZES = ["sm", "lg", "small", "large"] as const

/** `<newt-divider>September 4, 2026</newt-divider>`; with no content it is a plain rule. */
export const NewtDivider = defineStatic({
  tag: "newt-divider",
  // With no label there is nothing to make room for between the two rules.
  css: [css, ":host(:empty) .newt-divider{gap:0}"],
  display: "block",
  properties: {
    size: { values: SIZES },
    noLine: { type: Boolean, attribute: "no-line" },
  },
  render: (el) =>
    html`<div
      part="divider"
      class=${bem("newt-divider", oneOf(SIZES, el.size), el.noLine && "no-line")}
      role="separator"
    >
      <slot></slot>
    </div>`,
})
