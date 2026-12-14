import { html, nothing } from "lit"

import { defineStatic } from "./static"

import css from "../../cli/registry/html/components/attachment.css?raw"
import button from "../../cli/registry/html/components/button.css?raw"

/** `<newt-attachment name="log.txt" size="1.2 MB" href="/log.txt">` */
export const NewtAttachment = defineStatic({
  tag: "newt-attachment",
  css: [button, css],
  display: "block",
  properties: { name: {}, size: {}, href: {} },
  render: (el) =>
    html`<div part="attachment" class="newt-attachment">
      <div class="newt-attachment__icon" aria-hidden="true">
        <slot name="icon">FILE</slot>
      </div>
      <div class="newt-attachment__meta">
        <div part="name" class="newt-attachment__name">${el.name}</div>
        <div part="size" class="newt-attachment__size">${el.size}</div>
      </div>
      ${
        el.href
          ? html`<a
              part="download"
              class="newt-btn newt-btn--secondary newt-btn--icon"
              href=${el.href}
              download=${el.name ?? ""}
              aria-label="Download ${el.name ?? "file"}"
              >⬇</a
            >`
          : nothing
      }
      <slot></slot>
    </div>`,
})
