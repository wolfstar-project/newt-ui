import { html } from "lit"

import { defineStatic } from "./static"

import css from "../../cli/registry/html/components/card.css?raw"

/**
 * `<newt-card><span slot="title">Title</span><span slot="description">Text</span></newt-card>`.
 * The default slot follows the description; an empty title or description is hidden.
 */
export const NewtCard = defineStatic({
  tag: "newt-card",
  css: [css],
  display: "block",
  render: () =>
    html`<div part="card" class="newt-card">
      <div part="title" class="newt-card__title" data-slot>
        <slot name="title"></slot>
      </div>
      <p part="description" class="newt-card__description" data-slot>
        <slot name="description"></slot>
      </p>
      <slot></slot>
    </div>`,
})
