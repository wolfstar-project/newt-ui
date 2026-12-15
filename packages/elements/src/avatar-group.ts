import { html, nothing } from "lit"

import { defineStatic, rewrite } from "./static"

import css from "../../cli/registry/html/components/avatar-group.css?raw"
import avatar from "../../cli/registry/html/components/avatar.css?raw"

const group = rewrite(css, [
  [
    ".newt-avatar-group > * + *",
    ".newt-avatar-group ::slotted(:not(:first-child))",
  ],
  [".newt-avatar-group > *", ".newt-avatar-group ::slotted(*)"],
])

/** `<newt-avatar-group label="In voice" overflow="2">` around avatars. */
export const NewtAvatarGroup = defineStatic({
  tag: "newt-avatar-group",
  css: [avatar, group],
  display: "inline-block",
  properties: { label: {}, overflow: { type: Number } },
  render: (el) =>
    html`<div
      part="group"
      class="newt-avatar-group"
      role="group"
      aria-label=${el.label ?? nothing}
    >
      <slot></slot>${
        el.overflow
          ? html`<div
              class="newt-avatar newt-avatar--sm newt-avatar-group__overflow"
              style="margin-inline-start: -8px"
            >
              <span aria-hidden="true">+${el.overflow}</span>
              <span class="newt-avatar-group__label">${el.overflow} more</span>
            </div>`
          : nothing
      }
    </div>`,
})
