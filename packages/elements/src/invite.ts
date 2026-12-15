import { html, nothing } from "lit"

import { defineStatic } from "./static"

import button from "../../cli/registry/html/components/button.css?raw"
import css from "../../cli/registry/html/components/invite.css?raw"

const count = (text: string | undefined, modifier: string) =>
  text
    ? html`<span class="newt-invite__count ${modifier}"
        ><span class="newt-invite__dot" aria-hidden="true"></span>${text}</span
      >`
    : nothing

/** A server invite: `name`, `href`, `icon`, `online`, `members`. */
export const NewtInvite = defineStatic({
  tag: "newt-invite",
  css: [button, css],
  display: "block",
  properties: {
    name: {},
    href: {},
    icon: {},
    online: {},
    members: {},
    eyebrow: {},
    action: {},
  },
  render: (el) => {
    return html`<div part="invite" class="newt-invite">
      <span part="eyebrow" class="newt-invite__eyebrow"
        >${el.eyebrow ?? "You've been invited to join a server"}</span
      >
      <div class="newt-invite__body">
        ${el.icon ? html`<img class="newt-invite__icon" src=${el.icon} alt="" />` : nothing}
        <div class="newt-invite__info">
          <a part="name" class="newt-invite__name" href=${el.href ?? nothing}
            >${el.name}</a
          >
          <div class="newt-invite__counts">
            ${count(el.online, "newt-invite__count--online")}${count(el.members, "")}
          </div>
        </div>
        <slot
          >${
            el.href
              ? html`<a class="newt-btn newt-btn--success" href=${el.href}
                  >${el.action ?? "Join"}</a
                >`
              : nothing
          }</slot
        >
      </div>
    </div>`
  },
})
