import { html, nothing } from "lit"

import { oneOf } from "./base"
import { defineStatic } from "./static"

import css from "../../cli/registry/html/components/mention.css?raw"

const TYPES = ["user", "channel", "role", "app"] as const

/**
 * `<newt-mention type="role" color="#f0b232">@Moderator</newt-mention>`. With
 * `href` it is a link, with `interactive` a button, otherwise plain text.
 */
export const NewtMention = defineStatic({
  tag: "newt-mention",
  css: [css],
  properties: {
    type: { values: TYPES },
    color: {},
    href: {},
    avatar: {},
    interactive: { type: Boolean },
  },
  render: (el) => {
    const type = oneOf(TYPES, el.type) ?? "user"
    const classes = `newt-mention newt-mention--${type}${el.avatar ? " newt-mention--with-avatar" : ""}`
    const style = el.color ? `--newt-mention-color: ${el.color}` : nothing
    const content = html`${
        el.avatar
          ? html`<img class="newt-mention__avatar" src=${el.avatar} alt="" />`
          : nothing
      }<slot></slot>`
    if (el.href)
      return html`<a
        part="mention"
        class=${classes}
        style=${style}
        href=${el.href}
        >${content}</a
      >`
    return el.interactive
      ? html`<button
          part="mention"
          type="button"
          class=${classes}
          style=${style}
        >
          ${content}
        </button>`
      : html`<span part="mention" class=${classes} style=${style}
          >${content}</span
        >`
  },
})
