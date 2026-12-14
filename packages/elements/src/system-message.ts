import { html } from "lit"

import { oneOf } from "./base"
import { bem, defineStatic } from "./static"

import css from "../../cli/registry/html/components/system-message.css?raw"

const TYPES = ["join", "leave", "boost", "pin", "call"] as const
const GLYPHS = { join: "→", leave: "←", boost: "◆", pin: "📌", call: "📞" }

/** `<newt-system-message type="join" actor="ada" time="09:41">joined.</…>` */
export const NewtSystemMessage = defineStatic({
  tag: "newt-system-message",
  css: [css],
  display: "block",
  properties: { type: { values: TYPES }, actor: {}, time: {} },
  render: (el) => {
    const type = oneOf(TYPES, el.type) ?? "join"
    return html`<div part="message" class=${bem("newt-system", type)}>
      <span class="newt-system__icon" aria-hidden="true"
        ><slot name="icon">${GLYPHS[type]}</slot></span
      >
      <span>
        <span class="newt-system__actor">${el.actor}</span>
        <slot></slot>
        <span class="newt-system__time">${el.time}</span>
      </span>
    </div>`
  },
})
