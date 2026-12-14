import { html } from "lit"

import { oneOf } from "./base"
import { defineStatic } from "./static"

import avatar from "../../cli/registry/html/components/avatar.css?raw"
import css from "../../cli/registry/html/components/status-indicator.css?raw"

export const STATUSES = [
  "online",
  "idle",
  "dnd",
  "offline",
  "streaming",
] as const

const LABELS = {
  online: "Online",
  idle: "Idle",
  dnd: "Do not disturb",
  offline: "Offline",
  streaming: "Streaming",
} as const

/**
 * `<newt-status status="idle"><newt-avatar>A</newt-avatar></newt-status>`.
 * The dot's state is also written out as visually hidden text (`label`).
 */
export const NewtStatus = defineStatic({
  tag: "newt-status",
  css: [avatar, css],
  display: "inline-flex",
  properties: { status: { values: STATUSES }, label: {} },
  render: (el) => {
    const status = oneOf(STATUSES, el.status) ?? "online"
    return html`<div part="status" class="newt-status">
      <slot></slot>
      <div part="dot" class="newt-status__dot newt-status__dot--${status}">
        <span class="newt-status__label">${el.label ?? LABELS[status]}</span>
      </div>
    </div>`
  },
})
