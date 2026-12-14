import { html } from "lit"

import { oneOf } from "./base"
import { bem, defineStatic } from "./static"

import css from "../../cli/registry/html/components/badge.css?raw"

const TONES = ["brand", "success", "warning", "danger"] as const

/** `<newt-badge tone="success" dot>Online</newt-badge>` */
export const NewtBadge = defineStatic({
  tag: "newt-badge",
  css: [css],
  properties: { tone: { values: TONES }, dot: { type: Boolean } },
  render: (el) =>
    html`<span
      part="badge"
      class=${bem("newt-badge", oneOf(TONES, el.tone), el.dot && "dot")}
      ><slot></slot
    ></span>`,
})
