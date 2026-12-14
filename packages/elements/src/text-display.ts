import { html, nothing } from "lit"

import { oneOf } from "./base"
import { bem, defineStatic } from "./static"

import css from "../../cli/registry/html/components/text-display.css?raw"

const VARIANTS = ["heading-1", "heading-2", "heading-3", "subtext"] as const

/** `<newt-text-display variant="heading-2">Server rules</newt-text-display>` */
export const NewtTextDisplay = defineStatic({
  tag: "newt-text-display",
  css: [css],
  display: "block",
  properties: { variant: { values: VARIANTS } },
  render: (el) => {
    const variant = oneOf(VARIANTS, el.variant)
    const level = variant?.startsWith("heading-") ? variant.slice(-1) : null
    return html`<div
      part="text"
      class=${bem("newt-text-display", variant)}
      role=${level ? "heading" : nothing}
      aria-level=${level ?? nothing}
    >
      <slot></slot>
    </div>`
  },
})
