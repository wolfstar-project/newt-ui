import { html, nothing } from "lit"

import { defineStatic } from "./static"

import css from "../../cli/registry/html/components/reply-preview.css?raw"

/** The quoted line above a reply, or above the result of a command. */
export const NewtReply = defineStatic({
  tag: "newt-reply",
  css: [css],
  display: "block",
  properties: { author: {}, avatar: {}, action: {}, command: {} },
  render: (el) =>
    html`<div part="reply" class="newt-reply">
      ${el.avatar ? html`<img class="newt-reply__avatar" src=${el.avatar} alt="" />` : nothing}
      <span part="author" class="newt-reply__author">${el.author}</span>
      ${el.action ? html`<span class="newt-reply__action">${el.action}</span>` : nothing}
      ${
        el.command
          ? html`<span class="newt-reply__command"
              ><span class="newt-reply__command-name">${el.command}</span></span
            >`
          : html`<span part="text" class="newt-reply__text"
              ><slot></slot
            ></span>`
      }
    </div>`,
})
