import { html } from "lit"

import { defineStatic, rewrite } from "./static"

import css from "../../cli/registry/html/components/media-gallery.css?raw"

const gallery = rewrite(css, [
  [
    ".newt-gallery--3 > .newt-gallery__item:first-child",
    ".newt-gallery--3 ::slotted(:first-child)",
  ],
  [".newt-gallery__item--spoiler", "::slotted([data-spoiler])"],
  [".newt-gallery__item", "::slotted(*)"],
])

/** A grid of its `<img>` children; `data-spoiler` blurs one. */
export const NewtGallery = defineStatic({
  tag: "newt-gallery",
  css: [gallery],
  display: "block",
  render: (el) => {
    const count = el.childElementCount
    return html`<div
      part="gallery"
      class="newt-gallery newt-gallery--${count > 4 ? "many" : count}"
    >
      <slot @slotchange=${() => el.requestUpdate()}></slot>
    </div>`
  },
})
