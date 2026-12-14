import { html, nothing } from "lit"

import { defineStatic } from "./static"

import css from "../../cli/registry/html/components/app-invite.css?raw"
import button from "../../cli/registry/html/components/button.css?raw"

/** An app invite: `name`, `href`, `banner`, `icon`; the content describes it. */
export const NewtAppInvite = defineStatic({
  tag: "newt-app-invite",
  css: [button, css],
  display: "block",
  properties: { name: {}, href: {}, banner: {}, icon: {}, action: {} },
  render: (el) =>
    html`<article part="invite" class="newt-app-invite" aria-labelledby="name">
      ${el.banner ? html`<img class="newt-app-invite__banner" src=${el.banner} alt="" />` : nothing}
      <div class="newt-app-invite__body">
        <div class="newt-app-invite__header">
          ${el.icon ? html`<img class="newt-app-invite__icon" src=${el.icon} alt="" />` : nothing}
          <div class="newt-app-invite__info">
            <a
              id="name"
              part="name"
              class="newt-app-invite__name"
              href=${el.href ?? nothing}
              >${el.name}</a
            >
            <p class="newt-app-invite__description"><slot></slot></p>
          </div>
        </div>
        ${
          el.href
            ? html`<a
                part="action"
                class="newt-btn newt-btn--secondary newt-app-invite__action"
                href=${el.href}
                >${el.action ?? "Learn More"}</a
              >`
            : nothing
        }
      </div>
    </article>`,
})
