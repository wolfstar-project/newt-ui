import { html, nothing } from "lit"

import { oneOf } from "./base"
import { bem, defineStatic, rewrite } from "./static"
import { STATUSES } from "./status-indicator"

import avatar from "../../cli/registry/html/components/avatar.css?raw"
import css from "../../cli/registry/html/components/member-list.css?raw"
import status from "../../cli/registry/html/components/status-indicator.css?raw"

const list = rewrite(css, [
  [
    ".newt-member-list__section + .newt-member-list__section",
    ":host(:not(:first-of-type)) .newt-member-list__section",
  ],
  [
    '.newt-member-list__section--offline [role="listitem"]',
    ".newt-member-list__section--offline ::slotted(newt-member)",
  ],
])

/** `<newt-member-list heading="Offline — 1" offline>` around `<newt-member>`s. */
export const NewtMemberList = defineStatic({
  tag: "newt-member-list",
  css: [list],
  display: "block",
  properties: { heading: {}, offline: { type: Boolean } },
  render: (el) =>
    html`<section
      part="section"
      class=${bem("newt-member-list__section", el.offline && "offline")}
    >
      <h3 part="heading" class="newt-member-list__heading" id="heading">
        ${el.heading}
      </h3>
      <div class="newt-member-list" role="list" aria-labelledby="heading">
        <slot></slot>
      </div>
    </section>`,
})

/**
 * `<newt-member name="ada" note="Role" status="online" interactive></newt-member>`.
 * The `avatar` slot takes a `<newt-avatar>`, `tag` a `<newt-role-tag>`.
 */
export const NewtMember = defineStatic({
  tag: "newt-member",
  css: [avatar, status, list],
  display: "block",
  role: "listitem",
  properties: {
    name: {},
    note: {},
    color: {},
    status: { values: STATUSES },
    app: { type: Boolean },
    offline: { type: Boolean },
    interactive: { type: Boolean },
  },
  render: (el) => {
    const state = oneOf(STATUSES, el.status)
    const content = html`<div class="newt-status">
        <slot name="avatar"
          ><div class="newt-avatar newt-avatar--md">
            ${el.name?.charAt(0).toUpperCase()}
          </div></slot
        >${
          state
            ? html`<div class="newt-status__dot newt-status__dot--${state}">
                <span class="newt-status__label">${state}</span>
              </div>`
            : nothing
        }
      </div>
      <div class="newt-member__info">
        <div class="newt-member__name-row">
          <span part="name" class="newt-member__name">${el.name}</span>${
            el.app
              ? html`<span
                  class="newt-member__app"
                  role="img"
                  aria-label="Application"
                  >APP</span
                >`
              : nothing
          }
        </div>
        <span part="note" class="newt-member__role"
          >${el.note}<slot></slot
        ></span>
      </div>
      <slot name="tag"></slot>`
    const style = el.color ? `--newt-member-name-color: ${el.color}` : nothing
    return el.interactive
      ? html`<button
          part="member"
          type="button"
          class="newt-member newt-member--interactive"
          style=${style}
        >
          ${content}
        </button>`
      : html`<div part="member" class="newt-member" style=${style}>
          ${content}
        </div>`
  },
})
