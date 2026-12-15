import { html, nothing } from "lit"

import { defineStatic, fire } from "./static"

import css from "../../cli/registry/html/components/channel-header.css?raw"

/**
 * `<newt-channel-header name="general" topic="Say hello">`. `back` adds the
 * back button (event `back`), with `unread` as its count; `menu` turns the
 * name into a button (event `title`). The toolbar is the `actions` slot.
 */
export const NewtChannelHeader = defineStatic({
  tag: "newt-channel-header",
  css: [css],
  display: "block",
  properties: {
    name: {},
    topic: {},
    online: {},
    back: { type: Boolean },
    unread: { type: Number },
    menu: { type: Boolean },
  },
  events: ["back", "title"],
  render: (el) => {
    const name = html`<span class="newt-channel-header__icon" aria-hidden="true"
        ><slot name="icon">#</slot></span
      ><span part="name" class="newt-channel-header__name">${el.name}</span>`
    return html`<div part="header" class="newt-channel-header">
      <div class="newt-channel-header__info">
        ${
          el.back
            ? html`<button
                type="button"
                class="newt-channel-header__back"
                aria-label=${
                  el.unread
                    ? `Back to channels, ${el.unread} unread`
                    : "Back to channels"
                }
                @click=${() => fire(el, "back")}
              >
                ‹${
                  el.unread
                    ? html`<span class="newt-channel-header__back-badge"
                        >${el.unread}</span
                      >`
                    : nothing
                }
              </button>`
            : nothing
        }
        ${
          el.menu
            ? html`<button
                type="button"
                class="newt-channel-header__title"
                @click=${() => fire(el, "title")}
              >
                ${name}<span
                  class="newt-channel-header__title-chevron"
                  aria-hidden="true"
                  >›</span
                >
              </button>`
            : name
        }
        ${
          el.topic
            ? html`<span
                  class="newt-channel-header__divider"
                  aria-hidden="true"
                ></span
                ><span part="topic" class="newt-channel-header__topic"
                  >${el.topic}</span
                >`
            : nothing
        }
      </div>
      <div part="toolbar" class="newt-channel-header__toolbar">
        ${
          el.online
            ? html`<span class="newt-channel-header__online"
                ><span
                  class="newt-channel-header__online-dot"
                  aria-hidden="true"
                ></span
                >${el.online}</span
              >`
            : nothing
        }
        <slot name="actions"></slot>
      </div>
    </div>`
  },
})

/** An icon button, or the search pill with `search`, of a channel header. */
export const NewtChannelAction = defineStatic({
  tag: "newt-channel-action",
  css: [css],
  properties: {
    label: {},
    pressed: { type: Boolean },
    toggle: { type: Boolean },
    search: { type: Boolean },
    disabled: { type: Boolean },
  },
  render: (el) =>
    el.search
      ? html`<button
          part="action"
          type="button"
          class="newt-channel-header__search"
          ?disabled=${el.disabled}
        >
          <span class="newt-channel-header__search-label"
            >${el.label ?? "Search"}</span
          ><slot></slot>
        </button>`
      : html`<button
          part="action"
          type="button"
          class="newt-channel-header__action"
          aria-label=${el.label ?? nothing}
          aria-pressed=${el.toggle ? String(el.pressed) : nothing}
          data-state=${el.pressed ? "active" : nothing}
          ?disabled=${el.disabled}
        >
          <slot></slot>
        </button>`,
})
