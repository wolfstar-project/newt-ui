import { defineStatic } from "./static"

import css from "../../cli/registry/html/components/avatar.css?raw"

// `avatar.css` styles `.newt-avatar img`, which cannot reach a slotted image.
const slotted = `::slotted(img){width:100%;height:100%;object-fit:cover}`

/** `<newt-avatar size="sm">N</newt-avatar>`, or an `<img>` as the content. */
export const NewtAvatar = defineStatic({
  tag: "newt-avatar",
  css: [css, slotted],
  rootClass: "newt-avatar",
  template: `<div part="avatar" class="newt-avatar"><slot></slot></div>`,
  enums: { size: ["xs", "sm", "md", "lg"] },
})
