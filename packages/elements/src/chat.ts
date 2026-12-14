import { html } from "lit"

import { defineStatic } from "./static"

import css from "../../cli/registry/html/components/chat.css?raw"
import scrollbar from "../../cli/registry/html/components/scrollbar.css?raw"

/** A column with a scrolling body and a `footer` slot for the composer. */
export const NewtChat = defineStatic({
  tag: "newt-chat",
  css: [scrollbar, css],
  display: "flex",
  properties: { label: {} },
  render: (el) =>
    html`<section
      part="chat"
      class="newt-chat"
      style="flex: 1; min-width: 0"
      aria-label=${el.label ?? "Chat"}
    >
      <div
        part="body"
        class="newt-chat__body newt-scrollbar"
        tabindex="0"
        role="group"
        aria-label="${el.label ?? "Chat"} messages"
      >
        <div class="newt-chat__body-inner"><slot></slot></div>
      </div>
      <div part="footer" class="newt-chat__footer">
        <slot name="footer"></slot>
      </div>
    </section>`,
})
