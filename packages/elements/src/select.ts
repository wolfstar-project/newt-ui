import { html, nothing } from "lit"

import { define, oneOf } from "./base"
import { NewtFieldElement } from "./field"
import { bem } from "./static"

const SIZES = ["sm"] as const

/**
 * The native `<select>`, styled. Its choices are the element's `<option>`
 * children, mirrored into the shadow root.
 */
export class NewtSelect extends NewtFieldElement {
  static override properties = {
    ...NewtFieldElement.properties,
    size: { type: String, reflect: true, values: SIZES },
  }

  declare size: string | undefined

  #observer = new MutationObserver(() => this.requestUpdate())

  override connectedCallback() {
    super.connectedCallback()
    this.#observer.observe(this, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
    })
    if (!this.value) this.value = this.#initial()
  }

  override disconnectedCallback() {
    super.disconnectedCallback()
    this.#observer.disconnect()
  }

  get options() {
    return [...this.querySelectorAll("option")]
  }

  #initial() {
    const options = this.options
    const chosen =
      options.find((option) => option.hasAttribute("selected")) ?? options[0]
    return this.getAttribute("value") ?? chosen?.value ?? ""
  }

  override formResetCallback() {
    this.value = this.#initial()
  }

  protected override updated(changed: Map<PropertyKey, unknown>) {
    super.updated(changed)
    const select = this.shadowRoot!.querySelector("select")
    if (select) select.value = this.value
  }

  override render() {
    return this.field(
      html`<div class="newt-select-group">
        <select
          id="control"
          part="control"
          class=${bem("newt-select", oneOf(SIZES, this.size))}
          aria-label=${this.label ? nothing : this.name}
          aria-invalid=${this.error ? "true" : nothing}
          aria-describedby=${this.describedBy}
          ?disabled=${this.isDisabled}
          ?required=${this.required}
          @input=${this.onInput}
          @change=${this.onChange}
        >
          ${this.options.map(
            (option) =>
              html`<option value=${option.value} ?disabled=${option.disabled}>
                ${option.textContent}
              </option>`
          )}
        </select>
        <span class="newt-select-group__chevron" aria-hidden="true">⌄</span>
      </div>`
    )
  }
}

define("newt-select", NewtSelect)

declare global {
  interface HTMLElementTagNameMap {
    "newt-select": NewtSelect
  }
}
