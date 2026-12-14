import { html, nothing } from "lit"

import { defineStatic } from "./static"

import badge from "../../cli/registry/html/components/badge.css?raw"
import css from "../../cli/registry/html/components/bot-command-card.css?raw"

/** `<newt-command-card name="ban" bot="Moderation">` around its options. */
export const NewtCommandCard = defineStatic({
  tag: "newt-command-card",
  css: [badge, css],
  display: "block",
  properties: { name: {}, bot: {}, description: {} },
  render: (el) =>
    html`<div part="card" class="newt-command-card">
      <div class="newt-command-card__header">
        <span part="name" class="newt-command-card__name"
          ><span class="newt-command-card__slash">/</span>${el.name}</span
        >
        ${el.bot ? html`<span class="newt-badge newt-badge--brand">${el.bot}</span>` : nothing}
      </div>
      <div part="description" class="newt-command-card__desc">
        ${el.description}
      </div>
      <div class="newt-command-card__options" data-slot><slot></slot></div>
    </div>`,
})

export const NewtCommandCardOption = defineStatic({
  tag: "newt-command-card-option",
  css: [css],
  display: "block",
  properties: { name: {}, type: {}, required: { type: Boolean } },
  render: (el) =>
    html`<div part="option" class="newt-command-card__option">
      <span class="newt-command-card__opt-name">${el.name}</span>
      <span class="newt-command-card__opt-type">${el.type}</span>
      ${el.required ? html`<span class="newt-command-card__opt-required">required</span>` : nothing}
      <span class="newt-command-card__opt-desc"><slot></slot></span>
    </div>`,
})
