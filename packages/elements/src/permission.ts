import { html } from "lit"

import { define, oneOf, sheet } from "./base"
import { NewtFormElement, emitInput } from "./form"
import { hostCss, rewrite } from "./static"

import css from "../../cli/registry/html/components/permission.css?raw"

const VALUES = ["deny", "inherit", "allow"] as const
const BUTTONS = { deny: "✕", inherit: "/", allow: "✓" }
const NAMES = { deny: "Deny", inherit: "Inherit", allow: "Allow" }

const row = rewrite(css, [
  [".newt-permission:last-child", ":host(:last-of-type) .newt-permission"],
])

/** `<newt-permission name="kick" label="Kick members" value="allow">` */
export class NewtPermission extends NewtFormElement {
  static override shadowRootOptions = {
    ...NewtFormElement.shadowRootOptions,
    delegatesFocus: true,
  }
  static override styles = [hostCss("block"), sheet(row)]
  static override properties = {
    ...NewtFormElement.properties,
    value: { type: String, reflect: false, values: VALUES },
    label: { type: String },
    description: { type: String },
  }
  static events = ["input", "change"]

  declare value: string
  declare label: string
  declare description: string

  constructor() {
    super()
    this.value = "inherit"
    this.label = ""
    this.description = ""
  }

  protected override formValue() {
    return this.value
  }

  override formResetCallback() {
    this.value = this.getAttribute("value") ?? "inherit"
  }

  override render() {
    const current = oneOf(VALUES, this.value) ?? "inherit"
    return html`<div part="permission" class="newt-permission">
      <div class="newt-permission__info">
        <span class="newt-permission__name">${this.label}</span>
        <span class="newt-permission__desc">${this.description}</span>
      </div>
      <div
        class="newt-permission__states"
        role="group"
        aria-label=${this.label || this.name}
      >
        ${VALUES.map(
          (value) =>
            html`<button
              type="button"
              class="newt-permission__state newt-permission__state--${value}${
                value === current ? " newt-permission__state--active" : ""
              }"
              aria-pressed=${String(value === current)}
              aria-label=${NAMES[value]}
              ?disabled=${this.isDisabled}
              @click=${() => {
                if (value === current) return
                this.value = value
                emitInput(this)
              }}
            >
              ${BUTTONS[value]}
            </button>`
        )}
      </div>
    </div>`
  }
}

define("newt-permission", NewtPermission)

declare global {
  interface HTMLElementTagNameMap {
    "newt-permission": NewtPermission
  }
}
