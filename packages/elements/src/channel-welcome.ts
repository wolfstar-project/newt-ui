import { html, nothing } from "lit"

import { defineStatic, fire } from "./static"

import css from "../../cli/registry/html/components/channel-welcome.css?raw"

/** The top of a channel: `heading`, description, `action` button and `date`. */
export const NewtChannelWelcome = defineStatic({
  tag: "newt-channel-welcome",
  css: [css],
  display: "block",
  properties: { heading: {}, action: {}, date: {}, datetime: {} },
  events: ["action"],
  render: (el) =>
    html`<section part="welcome" class="newt-channel-welcome">
      <div class="newt-channel-welcome__icon" aria-hidden="true">
        <slot name="icon">#</slot>
      </div>
      <h2 part="title" class="newt-channel-welcome__title">${el.heading}</h2>
      <p part="description" class="newt-channel-welcome__description">
        <slot></slot>
      </p>
      ${
        el.action
          ? html`<button
              type="button"
              class="newt-channel-welcome__action"
              @click=${() => fire(el, "action")}
            >
              ${el.action}
            </button>`
          : nothing
      }
      ${
        el.date
          ? html`<div part="date" class="newt-channel-welcome__date">
              <span aria-hidden="true"></span>
              <time datetime=${el.datetime ?? nothing}>${el.date}</time>
              <span aria-hidden="true"></span>
            </div>`
          : nothing
      }
    </section>`,
})
