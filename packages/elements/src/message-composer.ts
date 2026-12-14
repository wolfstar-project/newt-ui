import { html } from "lit"

import { define, sheet } from "./base"
import { NewtFormElement } from "./form"
import { fire, hostCss } from "./static"

import css from "../../cli/registry/html/components/message-composer.css?raw"

/**
 * The message box. Enter or the send button fires `send` with the text and,
 * unless that is cancelled, clears the field. Slots: `leading` and `field`
 * (buttons inside the frame), `trailing`.
 */
export class NewtComposer extends NewtFormElement {
  static override shadowRootOptions = {
    ...NewtFormElement.shadowRootOptions,
    delegatesFocus: true,
  }
  static override styles = [hostCss("block"), sheet(css)]
  static override properties = {
    ...NewtFormElement.properties,
    value: { type: String },
    placeholder: { type: String },
    narrow: { type: Boolean, reflect: true },
  }
  static events = ["input", "send"]

  declare value: string
  declare placeholder: string
  declare narrow: boolean

  constructor() {
    super()
    this.value = ""
    this.placeholder = "Message"
    this.narrow = false
  }

  protected override formValue() {
    return this.value
  }

  override formResetCallback() {
    this.value = this.getAttribute("value") ?? ""
  }

  send() {
    const text = this.value.trim()
    if (!text || this.isDisabled) return
    if (fire(this, "send", { value: text })) this.value = ""
  }

  override render() {
    return html`<div
      part="composer"
      class="newt-composer${this.narrow ? " newt-composer--narrow" : ""}"
      role="group"
      aria-label="Message composer"
    >
      <slot name="leading"></slot>
      <div class="newt-composer__field" part="field">
        <input
          class="newt-composer__input"
          type="text"
          spellcheck="false"
          placeholder=${this.placeholder}
          aria-label=${this.placeholder}
          .value=${this.value}
          ?disabled=${this.isDisabled}
          @input=${(event: Event) => {
            if (event.target instanceof HTMLInputElement)
              this.value = event.target.value
          }}
          @keydown=${(event: KeyboardEvent) => {
            if (event.key !== "Enter" || event.isComposing) return
            event.preventDefault()
            this.send()
          }}
        />
        <slot name="field"></slot>
      </div>
      <slot name="trailing"></slot>
      <button
        class="newt-composer__button newt-composer__send"
        type="button"
        aria-label="Send message"
        ?disabled=${this.isDisabled || !this.value.trim()}
        @click=${() => this.send()}
      >
        ➤
      </button>
    </div>`
  }
}

define("newt-composer", NewtComposer)

declare global {
  interface HTMLElementTagNameMap {
    "newt-composer": NewtComposer
  }
}
