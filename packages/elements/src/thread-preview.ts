import { html, nothing } from "lit"

import { defineStatic } from "./static"

import css from "../../cli/registry/html/components/thread-preview.css?raw"

/** `<newt-thread href="#t" name="release-notes" count="14 messages">` */
export const NewtThread = defineStatic({
  tag: "newt-thread",
  css: [css],
  display: "block",
  properties: { href: {}, name: {}, count: {} },
  render: (el) =>
    html`<a part="thread" class="newt-thread" href=${el.href ?? nothing}>
      <span class="newt-thread__spine" aria-hidden="true"></span>
      <span part="name" class="newt-thread__name">${el.name}</span>
      <span class="newt-thread__count">${el.count}</span>
      <span part="last" class="newt-thread__last"><slot></slot></span>
    </a>`,
})
