import { html } from "lit"

import { defineStatic } from "./static"

import css from "../../cli/registry/html/components/kbd-tag.css?raw"

/** `<newt-kbd>Ctrl</newt-kbd>` */
export const NewtKbd = defineStatic({
  tag: "newt-kbd",
  css: [css],
  render: () => html`<span part="kbd" class="newt-kbd"><slot></slot></span>`,
})
