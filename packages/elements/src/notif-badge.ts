import { defineStatic } from "./static"

import css from "../../cli/registry/html/components/notif-badge.css?raw"

/**
 * `<newt-notif-badge>3</newt-notif-badge>`, or `kind="unread"` for the dot.
 * The host is `inline-flex`, like the badge, so that it can be positioned: set `position`,
 * `top` and `right` on the element itself.
 */
export const NewtNotifBadge = defineStatic({
  tag: "newt-notif-badge",
  css: [css],
  rootClass: "newt-notif-badge",
  template: `<div part="badge" class="newt-notif-badge"><slot></slot></div>`,
  display: "inline-flex",
  enums: { kind: ["mention", "unread"] },
})
