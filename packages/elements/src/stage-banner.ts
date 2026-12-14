import { html, nothing } from "lit"

import { defineStatic, fire } from "./static"

import css from "../../cli/registry/html/components/stage-banner.css?raw"

/**
 * The content is the announcement. `action` labels a button that fires
 * `action`; `dismissible` adds a close button, which fires `dismiss` and hides
 * the banner unless that is cancelled.
 */
export const NewtStageBanner = defineStatic({
  tag: "newt-stage-banner",
  css: [css],
  display: "block",
  properties: { action: {}, dismissible: { type: Boolean } },
  events: ["action", "dismiss"],
  render: (el) =>
    html`<div
      part="banner"
      class="newt-stage-banner${el.dismissible ? " newt-stage-banner--dismissible" : ""}"
    >
      <span part="dot" class="newt-stage-banner__dot" aria-hidden="true"></span>
      <slot></slot>
      ${
        el.action
          ? html`<button
              type="button"
              class="newt-stage-banner__action"
              @click=${() => fire(el, "action")}
            >
              ${el.action}
            </button>`
          : nothing
      }
      ${
        el.dismissible
          ? html`<button
              type="button"
              class="newt-stage-banner__close"
              aria-label="Dismiss"
              @click=${() => {
                if (fire(el, "dismiss")) el.hidden = true
              }}
            >
              ×
            </button>`
          : nothing
      }
    </div>`,
})
