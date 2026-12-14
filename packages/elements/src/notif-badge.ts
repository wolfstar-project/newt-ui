import { html } from "lit"

import { oneOf } from "./base"
import { bem, defineStatic } from "./static"

import css from "../../cli/registry/html/components/notif-badge.css?raw"

const KINDS = ["mention", "unread"] as const

/**
 * `<newt-notif-badge>3</newt-notif-badge>`, or `kind="unread"` for the dot.
 * The host is `inline-flex`, like the badge, so that it can be positioned: set
 * `position`, `top` and `right` on the element itself.
 */
export const NewtNotifBadge = defineStatic({
  tag: "newt-notif-badge",
  css: [css],
  display: "inline-flex",
  properties: { kind: { values: KINDS } },
  render: (el) =>
    html`<div
      part="badge"
      class=${bem("newt-notif-badge", oneOf(KINDS, el.kind))}
    >
      <slot></slot>
    </div>`,
})
