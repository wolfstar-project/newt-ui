import { html } from "lit"

import { defineStatic } from "./static"

import css from "../../cli/registry/html/components/inline-code.css?raw"

/** `<newt-inline-code>pnpm install</newt-inline-code>` */
export const NewtInlineCode = defineStatic({
  tag: "newt-inline-code",
  css: [css],
  render: () =>
    html`<code part="code" class="newt-inline-code"><slot></slot></code>`,
})
