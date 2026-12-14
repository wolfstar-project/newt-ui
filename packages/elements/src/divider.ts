import { defineStatic } from "./static"

import css from "../../cli/registry/html/components/divider.css?raw"

/** `<newt-divider>September 4, 2026</newt-divider>`; with no content it is a plain rule. */
export const NewtDivider = defineStatic({
  tag: "newt-divider",
  css: [css],
  display: "block",
  rootClass: "newt-divider",
  template: `<div part="divider" class="newt-divider" role="separator"><slot></slot></div>`,
  enums: { size: ["sm", "lg", "small", "large"] },
  flags: ["no-line"],
})
