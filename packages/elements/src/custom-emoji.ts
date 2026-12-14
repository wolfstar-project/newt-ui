import { html, nothing } from "lit"

import { defineStatic } from "./static"

import css from "../../cli/registry/html/components/custom-emoji.css?raw"

/** `<newt-emoji src="party.png" name=":party:" jumbo>` */
export const NewtEmoji = defineStatic({
  tag: "newt-emoji",
  css: [css],
  properties: { src: {}, name: {}, jumbo: { type: Boolean } },
  render: (el) =>
    html`<img
      part="emoji"
      class="newt-emoji${el.jumbo ? " newt-emoji--jumbo" : ""}"
      src=${el.src ?? nothing}
      alt=${el.name ?? ""}
      title=${el.name ?? nothing}
    />`,
})
