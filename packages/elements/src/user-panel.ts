import { html, nothing } from "lit"

import { defineStatic, fire } from "./static"

import css from "../../cli/registry/html/components/user-panel.css?raw"

/**
 * A button of the user panel: `label`, the icon as content. With `toggle` it
 * flips `pressed` and fires `toggle`.
 */
export const NewtUserPanelButton = defineStatic({
  tag: "newt-user-panel-button",
  css: [css],
  display: "inline-flex",
  properties: {
    label: {},
    toggle: { type: Boolean },
    pressed: { type: Boolean },
  },
  events: ["toggle"],
  render: (el) =>
    html`<button
      part="button"
      type="button"
      class="newt-user-panel__button"
      aria-label=${el.label ?? nothing}
      aria-pressed=${el.toggle ? String(el.pressed) : nothing}
      @click=${() => {
        if (!el.toggle) return
        el.pressed = !el.pressed
        fire(el, "toggle", { pressed: el.pressed })
      }}
    >
      <slot></slot>
    </button>`,
})

/**
 * `<newt-user-panel name="ada" status="Online">` with an `avatar` slot and
 * `<newt-user-panel-button>`s.
 */
export const NewtUserPanel = defineStatic({
  tag: "newt-user-panel",
  css: [css],
  display: "block",
  properties: { name: {}, status: {} },
  render: (el) =>
    html`<section
      part="panel"
      class="newt-user-panel"
      aria-label="User controls"
    >
      <slot name="avatar"></slot>
      <div class="newt-user-panel__info">
        <span class="newt-user-panel__name">${el.name}</span>
        <span class="newt-user-panel__status">${el.status}</span>
      </div>
      <div class="newt-user-panel__actions"><slot></slot></div>
    </section>`,
})
