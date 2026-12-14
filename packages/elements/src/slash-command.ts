import { html, nothing } from "lit"

import { bem, defineStatic } from "./static"

import css from "../../cli/registry/html/components/slash-command.css?raw"

/**
 * `<newt-command name="ban" path="member">` with
 * `<newt-command-option name="user" value="@ada">` children.
 */
export const NewtCommand = defineStatic({
  tag: "newt-command",
  css: [css],
  properties: { name: {}, path: {}, label: {} },
  render: (el) =>
    html`<span
      part="command"
      class="newt-command"
      role="group"
      aria-label=${el.label ?? `Slash command /${[el.name, el.path].filter(Boolean).join(" ")}`}
      ><span class="newt-command__icon" aria-hidden="true">/</span
      ><span class="newt-command__name">${el.name}</span>${(el.path ?? "")
        .split(" ")
        .filter(Boolean)
        .map(
          (segment) =>
            html`${" "}<span class="newt-command__segment">${segment}</span>`
        )}<slot></slot
    ></span>`,
})

export const NewtCommandOption = defineStatic({
  tag: "newt-command-option",
  css: [css],
  properties: {
    name: {},
    value: {},
    placeholder: {},
    focused: { type: Boolean },
  },
  // The space between two chips is part of the command's text.
  render: (el) =>
    html`${" "}<span
        part="option"
        class=${bem("newt-command__option", el.focused && "focused")}
        ><span class="newt-command__option-name">${el.name}:</span>${
          el.value
            ? html`<span class="newt-command__option-value">${el.value}</span>`
            : el.placeholder
              ? html`<span class="newt-command__option-placeholder"
                  >${el.placeholder}</span
                >`
              : nothing
        }</span
      >`,
})
