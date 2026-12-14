import { html } from "lit"

import { defineStatic } from "./static"

import css from "../../cli/registry/html/components/channel-topic.css?raw"

/** `<newt-channel-topic name="general">Say hello</newt-channel-topic>` */
export const NewtChannelTopic = defineStatic({
  tag: "newt-channel-topic",
  css: [css],
  display: "block",
  properties: { name: {} },
  render: (el) =>
    html`<div part="topic" class="newt-channel-topic">
      <span class="newt-channel-topic__icon" aria-hidden="true"
        ><slot name="icon">#</slot></span
      >
      <span part="name" class="newt-channel-topic__name">${el.name}</span>
      <span class="newt-channel-topic__divider"></span>
      <span part="description" class="newt-channel-topic__desc"
        ><slot></slot
      ></span>
    </div>`,
})
