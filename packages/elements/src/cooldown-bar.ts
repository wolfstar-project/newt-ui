import { html } from "lit"

import { bem, defineStatic } from "./static"

import css from "../../cli/registry/html/components/cooldown-bar.css?raw"

/** `<newt-cooldown label="Command cooldown" remaining="3.2s" value="40">` */
export const NewtCooldown = defineStatic({
  tag: "newt-cooldown",
  css: [css],
  display: "block",
  properties: {
    label: {},
    remaining: {},
    value: { type: Number },
    ready: { type: Boolean },
  },
  render: (el) => {
    const value = Math.min(100, Math.max(0, el.value || 0))
    return html`<div part="cooldown" class="newt-cooldown">
      <div part="label" class="newt-cooldown__label">
        <span>${el.label}</span><strong>${el.remaining}</strong>
      </div>
      <div
        part="track"
        class="newt-cooldown__track"
        role="progressbar"
        aria-label=${el.label ?? "Cooldown"}
        aria-valuemin="0"
        aria-valuemax="100"
        aria-valuenow=${value}
      >
        <div
          part="fill"
          class=${bem("newt-cooldown__fill", el.ready && "ready")}
          style="width: ${value}%"
        ></div>
      </div>
    </div>`
  },
})
