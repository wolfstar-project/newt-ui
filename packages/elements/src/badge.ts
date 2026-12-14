import { defineStatic } from "./static"

import css from "../../cli/registry/html/components/badge.css?raw"

/** `<newt-badge tone="success" dot>Online</newt-badge>` */
export const NewtBadge = defineStatic({
  tag: "newt-badge",
  css: [css],
  rootClass: "newt-badge",
  template: `<span part="badge" class="newt-badge"><slot></slot></span>`,
  enums: { tone: ["brand", "success", "warning", "danger"] },
  flags: ["dot"],
})
