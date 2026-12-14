import { html, svg } from "lit"

import { oneOf } from "./base"
import { defineStatic, rewrite } from "./static"

import css from "../../cli/registry/html/components/alert.css?raw"

const TONES = ["info", "success", "warning", "danger"] as const

const alert = rewrite(css, [
  [".newt-alert + .newt-alert", ":host(:not(:first-of-type)) .newt-alert"],
])

const PATHS = {
  info: "M12 11v6M12 7.5v.01M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z",
  success: "m8 12 3 3 5-6M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z",
  warning: "M12 9v5M12 17.5v.01M12 3.5 2.5 20h19L12 3.5Z",
  danger: "M12 8v5M12 16.5v.01M8 3h8l5 5v8l-5 5H8l-5-5V8l5-5Z",
} as const

/**
 * `<newt-alert tone="warning" heading="Slowmode is on">…</newt-alert>`.
 * `danger` is announced at once (`role="alert"`), the others politely.
 */
export const NewtAlert = defineStatic({
  tag: "newt-alert",
  css: [alert],
  display: "block",
  properties: { tone: { values: TONES }, heading: {} },
  render: (el) => {
    const tone = oneOf(TONES, el.tone) ?? "info"
    return html`<div
      part="alert"
      class="newt-alert newt-alert--${tone}"
      role=${tone === "danger" ? "alert" : "status"}
    >
      <svg class="newt-alert__icon" viewBox="0 0 24 24" aria-hidden="true">
        ${svg`<path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d=${PATHS[tone]} />`}
      </svg>
      <div class="newt-alert__body">
        <div part="title" class="newt-alert__title">${el.heading}</div>
        <div part="description" class="newt-alert__description">
          <slot></slot>
        </div>
        <div part="actions" class="newt-alert__actions" data-slot>
          <slot name="actions"></slot>
        </div>
      </div>
    </div>`
  },
})
