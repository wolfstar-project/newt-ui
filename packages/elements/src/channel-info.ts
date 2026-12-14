import { css as litCss, html, nothing } from "lit"

import { define, sheet } from "./base"
import { NewtPanelElement } from "./panel"
import { defineStatic, hostCss, rewrite } from "./static"

import css from "../../cli/registry/html/components/channel-info.css?raw"

const panel = rewrite(css, [
  [".newt-channel-info:focus", ":host(:focus) .newt-channel-info"],
])

const actionCss = rewrite(css, [
  [".newt-channel-info__action:is(button, a)", ".newt-channel-info__action"],
])

/** A round toolbar button: `label`, `disabled`, the icon as content. */
export const NewtInfoAction = defineStatic({
  tag: "newt-channel-info-action",
  css: [actionCss],
  display: "inline-flex",
  properties: { label: {}, disabled: { type: Boolean } },
  render: (el) =>
    html`<button
      part="button"
      type="button"
      class="newt-channel-info__action"
      aria-label=${el.label ?? nothing}
      ?disabled=${el.disabled}
    >
      <slot></slot>
    </button>`,
})

/**
 * `<newt-channel-info heading="general" subheading="Text Channel">` with
 * `actions`, `icon` and body content. Back closes it.
 */
export class NewtChannelInfo extends NewtPanelElement {
  static override styles = [
    hostCss("block"),
    sheet(panel),
    litCss`:host { outline: none; }`,
  ]
  static override properties = {
    ...NewtPanelElement.properties,
    heading: { type: String },
    subheading: { type: String },
  }

  declare heading: string
  declare subheading: string

  constructor() {
    super()
    this.heading = ""
    this.subheading = ""
  }

  protected override updated() {
    super.updated()
    if (!this.label)
      this.setAttribute(
        "aria-label",
        `Channel information for #${this.heading}`
      )
  }

  override render() {
    return html`<div part="panel" class="newt-channel-info">
      <div class="newt-channel-info__toolbar">
        <newt-channel-info-action label="Back to channel" data-newt-close
          >‹</newt-channel-info-action
        >
        <div class="newt-channel-info__actions">
          <slot name="actions"></slot>
        </div>
      </div>
      <div class="newt-channel-info__identity">
        <div class="newt-channel-info__icon" aria-hidden="true">
          <slot name="icon">#</slot>
        </div>
        <div>
          <div class="newt-channel-info__name">${this.heading}</div>
          <div class="newt-channel-info__type">${this.subheading}</div>
        </div>
      </div>
      <slot></slot>
    </div>`
  }
}

define("newt-channel-info", NewtChannelInfo)

declare global {
  interface HTMLElementTagNameMap {
    "newt-channel-info": NewtChannelInfo
  }
}
