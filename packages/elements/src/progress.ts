import { oneOf, part } from "./base"
import { defineStatic } from "./static"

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
  rootClass: "newt-progress",
  template: `<div part="progress" class="newt-progress" role="progressbar" aria-valuemin="0" aria-valuemax="100"><div part="fill" class="newt-progress__fill"></div></div>`,
  attributes: ["value", "tone", "label"],
  meta: { enums: { tone: TONES }, numbers: ["value"] },
  apply(host, node, root) {
    // No usable `value` is an indeterminate bar: empty, and no `aria-valuenow`.
    const raw = host.getAttribute("value")?.trim()
    const parsed = raw ? Number(raw) : Number.NaN
    const value = Number.isFinite(parsed)
      ? Math.min(100, Math.max(0, parsed))
      : undefined
    const tone = oneOf(TONES, host.getAttribute("tone"))
    const fill = part(root, ".newt-progress__fill", HTMLElement)
    fill.className = tone
      ? `newt-progress__fill newt-progress__fill--${tone}`
      : "newt-progress__fill"
    fill.style.width = `${value ?? 0}%`
    if (value === undefined) node.removeAttribute("aria-valuenow")
    else node.setAttribute("aria-valuenow", String(value))
    const label = host.getAttribute("label")
    if (label) node.setAttribute("aria-label", label)
    else node.removeAttribute("aria-label")
  },
})
