import { defineStatic } from "./static"

import css from "../../cli/registry/html/components/kbd-tag.css?raw"

/** `<newt-kbd>Ctrl</newt-kbd>` */
export const NewtKbd = defineStatic({
  tag: "newt-kbd",
  css: [css],
  rootClass: "newt-kbd",
  template: `<span part="kbd" class="newt-kbd"><slot></slot></span>`,
})
