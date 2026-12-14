import { html, nothing } from "lit"

import { oneOf } from "./base"
import { bem, defineStatic, rewrite } from "./static"

import css from "../../cli/registry/html/components/timeline.css?raw"

const TONES = ["success", "danger", "brand"] as const

const item = rewrite(css, [
  [
    ".newt-timeline__item:last-child",
    ":host(:last-of-type) .newt-timeline__item",
  ],
  [
    ".newt-timeline__item:not(:last-child)",
    ":host(:not(:last-of-type)) .newt-timeline__item",
  ],
])

export const NewtTimeline = defineStatic({
  tag: "newt-timeline",
  css: [css],
  display: "block",
  role: "list",
  render: () =>
    html`<div part="timeline" class="newt-timeline"><slot></slot></div>`,
})

/** `<newt-timeline-item heading="Joined" meta="Today" tone="success">` */
export const NewtTimelineItem = defineStatic({
  tag: "newt-timeline-item",
  css: [item],
  display: "block",
  role: "listitem",
  properties: { heading: {}, meta: {}, tone: { values: TONES } },
  render: (el) =>
    html`<div part="item" class="newt-timeline__item">
      <div
        part="dot"
        class=${bem("newt-timeline__dot", oneOf(TONES, el.tone))}
        aria-hidden="true"
      >
        <slot name="icon"></slot>
      </div>
      <div class="newt-timeline__content">
        <div part="title" class="newt-timeline__title">${el.heading}</div>
        <div part="meta" class="newt-timeline__meta">
          ${el.meta ? html`<div>${el.meta}</div>` : nothing}<slot></slot>
        </div>
      </div>
    </div>`,
})
