import { html } from "lit"

import { defineStatic } from "./static"

import css from "../../cli/registry/html/components/section.css?raw"

const slotted = `::slotted(img[slot=accessory]){max-inline-size:80px;border-radius:var(--newt-radius-md)}`

/** Text beside an accessory: a `heading`, the content, the `accessory` slot. */
export const NewtSection = defineStatic({
  tag: "newt-section",
  css: [css, slotted],
  display: "block",
  properties: { heading: {} },
  render: (el) =>
    html`<div part="section" class="newt-section">
      <div part="content" class="newt-section__content">
        <p part="heading" class="newt-section__heading">${el.heading}</p>
        <slot></slot>
      </div>
      <div class="newt-section__accessory" data-slot>
        <slot name="accessory"></slot>
      </div>
    </div>`,
})
