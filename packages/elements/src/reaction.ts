import { html, nothing } from "lit"

import { bem, defineStatic, fire } from "./static"

import css from "../../cli/registry/html/components/reaction.css?raw"

/**
 * `<newt-reaction emoji="👍" count="12" pressed></newt-reaction>`. A press
 * fires `toggle`; unless it is cancelled, `pressed` and `count` follow.
 */
export const NewtReaction = defineStatic({
  tag: "newt-reaction",
  css: [css],
  properties: {
    emoji: {},
    count: { type: Number },
    pressed: { type: Boolean },
    label: {},
  },
  events: ["toggle"],
  render: (el) => {
    const toggle = () => {
      const pressed = !el.pressed
      if (!fire(el, "toggle", { pressed })) return
      el.pressed = pressed
      el.count = Math.max(0, (el.count ?? 0) + (pressed ? 1 : -1))
    }
    return html`<button
      part="reaction"
      type="button"
      class=${bem("newt-reaction", el.pressed && "active")}
      aria-pressed=${String(el.pressed)}
      aria-label=${el.label || nothing}
      @click=${toggle}
    >
      <span class="newt-reaction__emoji" aria-hidden="true"
        ><slot>${el.emoji}</slot></span
      ><span class="newt-reaction__count">${el.count ?? 0}</span>
    </button>`
  },
})

/** Lays reactions out in a row. */
export const NewtReactionGroup = defineStatic({
  tag: "newt-reaction-group",
  css: [css],
  render: () =>
    html`<div part="group" class="newt-reaction-group"><slot></slot></div>`,
})
