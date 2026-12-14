import { html, nothing } from "lit"

import { defineStatic } from "./static"

import css from "../../cli/registry/html/components/server-banner.css?raw"

const item = (text: string | undefined, state: string) =>
  text
    ? html`<span class="newt-server-banner__meta-item"
        ><span
          class="newt-server-banner__meta-dot newt-server-banner__meta-dot--${state}"
        ></span
        >${text}</span
      >`
    : nothing

/** `<newt-server-banner name="newt" online="142 Online" members="1,024 Members">` */
export const NewtServerBanner = defineStatic({
  tag: "newt-server-banner",
  css: [css],
  display: "block",
  properties: { name: {}, online: {}, members: {} },
  render: (el) => {
    return html`<div part="banner" class="newt-server-banner">
      <div class="newt-server-banner__icon" aria-hidden="true">
        <slot name="icon">${el.name?.charAt(0).toUpperCase()}</slot>
      </div>
      <div class="newt-server-banner__info">
        <div part="name" class="newt-server-banner__name">${el.name}</div>
        <div part="meta" class="newt-server-banner__meta">
          ${item(el.online, "online")}${item(el.members, "offline")}
        </div>
      </div>
      <slot></slot>
    </div>`
  },
})
