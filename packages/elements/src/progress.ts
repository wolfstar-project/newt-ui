import { html, nothing } from "lit"

import { oneOf } from "./base"
import { bem, defineStatic } from "./static"

import css from "../../cli/registry/html/components/progress.css?raw"

const TONES = ["success", "danger"] as const

/**
 * `<newt-progress value="50" tone="success" label="Upload"></newt-progress>`.
 * `label` names the bar for assistive technology and is required for it to have
 * a name; there is no visible label. Without `value` the bar is indeterminate.
 */
export const NewtProgress = defineStatic({
  tag: "newt-progress",
  css: [css],
  display: "block",
  properties: { value: { numeric: true }, tone: { values: TONES }, label: {} },
  render: (el) => {
    // No usable `value` is an indeterminate bar: empty, and no `aria-valuenow`.
    const raw = el.value?.trim()
    const parsed = raw ? Number(raw) : Number.NaN
    const value = Number.isFinite(parsed)
      ? Math.min(100, Math.max(0, parsed))
      : undefined
    return html`<div
      part="progress"
      class="newt-progress"
      role="progressbar"
      aria-valuemin="0"
      aria-valuemax="100"
      aria-valuenow=${value ?? nothing}
      aria-label=${el.label || nothing}
    >
      <div
        part="fill"
        class=${bem("newt-progress__fill", oneOf(TONES, el.tone))}
        style="width: ${value ?? 0}%"
      ></div>
    </div>`
  },
})
