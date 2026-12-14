import { html } from "lit"

import { defineStatic } from "./static"

import css from "../../cli/registry/html/components/typing-indicator.css?raw"

/** `<newt-typing>someone is typing...</newt-typing>` */
export const NewtTyping = defineStatic({
  tag: "newt-typing",
  css: [css],
  render: () =>
    html`<div part="typing" class="newt-typing" role="status">
      <div part="dots" class="newt-typing__dots" aria-hidden="true">
        <span></span><span></span><span></span>
      </div>
      <slot></slot>
    </div>`,
})
