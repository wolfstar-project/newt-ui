import { html, nothing } from "lit"

import { defineStatic } from "./static"

import avatar from "../../cli/registry/html/components/avatar.css?raw"
import css from "../../cli/registry/html/components/voice-channel.css?raw"

/** `<newt-voice-channel name="Lounge">` around `<newt-voice-member>`s. */
export const NewtVoiceChannel = defineStatic({
  tag: "newt-voice-channel",
  css: [css],
  display: "block",
  properties: { name: {} },
  render: (el) =>
    html`<div part="channel" class="newt-voice-channel">
      <div part="header" class="newt-voice-channel__header">
        <span class="newt-voice-channel__icon" aria-hidden="true"
          ><slot name="icon">🔊</slot></span
        >
        ${el.name}
      </div>
      <div part="members" class="newt-voice-channel__members">
        <slot></slot>
      </div>
    </div>`,
})

export const NewtVoiceMember = defineStatic({
  tag: "newt-voice-member",
  css: [avatar, css],
  display: "block",
  properties: { name: {}, muted: { type: Boolean } },
  render: (el) =>
    html`<div part="member" class="newt-voice-channel__member">
      <slot name="avatar"
        ><div class="newt-avatar newt-avatar--sm">
          ${el.name?.charAt(0).toUpperCase()}
        </div></slot
      >
      ${el.name}
      <div
        class="newt-voice-channel__member-icons${
          el.muted ? " newt-voice-channel__member-icons--muted" : ""
        }"
      >
        <slot></slot
        >${el.muted ? html`<span role="img" aria-label="Muted">🔇</span>` : nothing}
      </div>
    </div>`,
})
