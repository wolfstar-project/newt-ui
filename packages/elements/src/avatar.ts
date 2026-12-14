import { html } from "lit"

import { oneOf } from "./base"
import { bem, defineStatic } from "./static"

import css from "../../cli/registry/html/components/avatar.css?raw"

// `avatar.css` styles `.newt-avatar img`, which cannot reach a slotted image.
const slotted = `::slotted(img){width:100%;height:100%;object-fit:cover}:host{border-radius:50%}`
const SIZES = ["xs", "sm", "md", "lg"] as const

/** `<newt-avatar size="sm">N</newt-avatar>`, or an `<img>` as the content. */
export const NewtAvatar = defineStatic({
  tag: "newt-avatar",
  css: [css, slotted],
  display: "inline-flex",
  properties: { size: { values: SIZES } },
  render: (el) =>
    html`<div part="avatar" class=${bem("newt-avatar", oneOf(SIZES, el.size))}>
      <slot></slot>
    </div>`,
})
