import { html } from "lit"

import { defineStatic } from "./static"

import css from "../../cli/registry/html/components/role-tag.css?raw"

/** `<newt-role-tag style="color: #f0b232">Moderator</newt-role-tag>`: the dot follows `color`. */
export const NewtRoleTag = defineStatic({
  tag: "newt-role-tag",
  css: [css],
  render: () =>
    html`<span part="role-tag" class="newt-role-tag"
      ><span part="dot" class="newt-role-tag__dot"></span><slot></slot
    ></span>`,
})
