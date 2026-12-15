import { html, nothing } from "lit"

import { defineStatic } from "./static"

import css from "../../cli/registry/html/components/user-profile.css?raw"

/**
 * A profile card: `banner` colour, `name`, `handle`, and the slots `avatar`,
 * `actions`, the default one (about me) and `roles`.
 */
export const NewtUserProfile = defineStatic({
  tag: "newt-user-profile",
  css: [css, ".newt-profile__actions{min-block-size:32px}"],
  display: "block",
  properties: {
    name: {},
    handle: {},
    banner: {},
    aboutLabel: { attribute: "about-label" },
    rolesLabel: { attribute: "roles-label" },
  },
  render: (el) =>
    html`<div part="profile" class="newt-profile">
      <div
        part="banner"
        class="newt-profile__banner"
        style=${el.banner ? `background: ${el.banner}` : nothing}
      ></div>
      <div class="newt-profile__head">
        <div part="actions" class="newt-profile__actions">
          <slot name="actions"></slot>
        </div>
        <div class="newt-profile__avatar-wrap"><slot name="avatar"></slot></div>
        <div part="name" class="newt-profile__name">${el.name}</div>
        <div part="handle" class="newt-profile__handle">${el.handle}</div>
        <div class="newt-profile__divider"></div>
      </div>
      <div part="body" class="newt-profile__body">
        <div data-slot>
          <div class="newt-profile__section-label">
            ${el.aboutLabel ?? "About me"}
          </div>
          <div class="newt-profile__bio"><slot></slot></div>
          <div class="newt-profile__divider"></div>
        </div>
        <div data-slot>
          <div class="newt-profile__section-label">
            ${el.rolesLabel ?? "Roles"}
          </div>
          <div class="newt-profile__roles"><slot name="roles"></slot></div>
        </div>
      </div>
    </div>`,
})
