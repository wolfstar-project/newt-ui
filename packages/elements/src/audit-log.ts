import { html, nothing } from "lit"

import { oneOf } from "./base"
import { defineStatic } from "./static"

import css from "../../cli/registry/html/components/audit-log.css?raw"

const KINDS = ["create", "update", "delete"] as const
const LABELS = { create: "Created", update: "Updated", delete: "Removed" }
const GLYPHS = { create: "+", update: "✎", delete: "−" }

export const NewtAuditLog = defineStatic({
  tag: "newt-audit-log",
  css: [css],
  display: "block",
  properties: { label: {} },
  render: (el) =>
    html`<div
      part="log"
      class="newt-audit-log"
      role="list"
      aria-label=${el.label ?? "Audit log"}
    >
      <slot></slot>
    </div>`,
})

/**
 * `<newt-audit-entry kind="update" time="Today at 14:23" expandable>`: the
 * content is the sentence, and the `changes` slot shows when expanded.
 */
export const NewtAuditEntry = defineStatic({
  tag: "newt-audit-entry",
  css: [css],
  display: "block",
  role: "listitem",
  properties: {
    kind: { values: KINDS },
    time: {},
    datetime: {},
    expandable: { type: Boolean },
    open: { type: Boolean },
  },
  render: (el) => {
    const kind = oneOf(KINDS, el.kind) ?? "update"
    const summary = html`<span
        class="newt-audit-log__kind newt-audit-log__kind--${kind}"
        ><span aria-hidden="true">${GLYPHS[kind]}</span
        ><span class="newt-audit-log__kind-label">${LABELS[kind]}</span></span
      >
      <slot name="avatar"></slot>
      <span part="text" class="newt-audit-log__text"><slot></slot></span>
      <time class="newt-audit-log__time" datetime=${el.datetime ?? nothing}
        >${el.time}</time
      >`
    return html`<div part="entry" class="newt-audit-log__entry">
      ${
        el.expandable
          ? html`<details class="newt-audit-log__details" ?open=${el.open}>
              <summary class="newt-audit-log__summary">
                ${summary}<span
                  class="newt-audit-log__chevron"
                  aria-hidden="true"
                  >›</span
                >
              </summary>
              <div class="newt-audit-log__changes">
                <slot name="changes"></slot>
              </div>
            </details>`
          : html`<div class="newt-audit-log__summary">${summary}</div>`
      }
    </div>`
  },
})
