import { html, nothing } from "lit"

import { defineStatic, fire } from "./static"

import css from "../../cli/registry/html/components/message-group.css?raw"

/**
 * One author's message: `author`, `time` (shown) and `datetime`, `bot`,
 * `verified`, `ephemeral`; slots `reply`, `avatar`, the content and
 * `reactions`. An ephemeral message fires `dismiss`.
 */
export const NewtMessageGroup = defineStatic({
  tag: "newt-message-group",
  css: [css],
  display: "block",
  role: "article",
  properties: {
    author: {},
    time: {},
    datetime: {},
    color: {},
    bot: { type: Boolean },
    verified: { type: Boolean },
    ephemeral: { type: Boolean },
    withReply: { type: Boolean, attribute: "with-reply" },
  },
  events: ["dismiss"],
  render: (el) =>
    html`<div
      part="group"
      class="newt-message-group${
        el.withReply ? " newt-message-group--with-reply" : ""
      }${el.ephemeral ? " newt-message-group--ephemeral" : ""}"
    >
      <div class="newt-message-group__reply" data-slot>
        <slot
          name="reply"
          @slotchange=${(event: Event) => {
            const slot = event.target
            if (slot instanceof HTMLSlotElement)
              el.withReply = slot.assignedElements().length > 0
          }}
        ></slot>
      </div>
      <div class="newt-message-group__avatar"><slot name="avatar"></slot></div>
      <div class="newt-message-group__body">
        <div part="header" class="newt-message-group__header">
          <span
            part="author"
            class="newt-message-group__author"
            style=${el.color ? `color: ${el.color}` : nothing}
            >${el.author}</span
          >
          ${
            el.bot
              ? html`<span
                  class="newt-message-group__author--bot"
                  role="img"
                  aria-label=${el.verified ? "Verified application" : "Application"}
                  >${el.verified ? "✓ " : ""}APP</span
                >`
              : nothing
          }
          ${
            el.time
              ? html`<time
                  class="newt-message-group__time"
                  datetime=${el.datetime ?? nothing}
                  >${el.time}</time
                >`
              : nothing
          }
        </div>
        <div part="content" class="newt-message-group__content">
          <slot></slot>
        </div>
        <div class="newt-message-group__reactions" data-slot>
          <slot name="reactions"></slot>
        </div>
        ${
          el.ephemeral
            ? html`<div
                class="newt-message-group__ephemeral-notice"
                role="status"
              >
                Only you can see this •
                <button
                  type="button"
                  class="newt-message-group__ephemeral-action"
                  @click=${() => {
                    if (fire(el, "dismiss")) el.hidden = true
                  }}
                >
                  Dismiss message
                </button>
              </div>`
            : nothing
        }
      </div>
    </div>`,
})
