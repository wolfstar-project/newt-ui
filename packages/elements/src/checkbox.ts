import { html } from "lit"

import { define, sheet } from "./base"
import { NewtCheckableElement } from "./checkable"
import { hostCss } from "./static"

import css from "../../cli/registry/html/components/checkbox-group.css?raw"

/**
 * `<newt-checkbox name="days" value="mon">Monday</newt-checkbox>`, with a
 * `description` slot and an `indeterminate` state.
 */
export class NewtCheckbox extends NewtCheckableElement {
  static override styles = [hostCss("block"), sheet(css)]
  static override properties = {
    ...NewtCheckableElement.properties,
    indeterminate: { type: Boolean, reflect: true },
  }

  declare indeterminate: boolean

  constructor() {
    super()
    this.indeterminate = false
  }

  override render() {
    return html`<label part="checkbox" class="newt-checkgroup__row">
      <input
        part="control"
        class="newt-checkgroup__input"
        type="checkbox"
        aria-label=${this.label || this.textContent?.trim() || this.name}
        .checked=${this.checked}
        .indeterminate=${this.indeterminate}
        ?disabled=${this.isDisabled}
        @change=${(event: Event) => {
          this.indeterminate = false
          this.onToggle(event)
        }}
      />
      <span class="newt-checkgroup__box" aria-hidden="true">
        <svg
          class="newt-checkgroup__check"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          stroke-width="2.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path
            class="newt-checkgroup__tick"
            d="M3 8.5 6.5 12 13 4.5"
            pathLength="1"
          />
          <path class="newt-checkgroup__dash" d="M4 8h8" pathLength="1" />
        </svg>
      </span>
      <span class="newt-checkgroup__text">
        <span class="newt-checkgroup__label"><slot></slot></span>
        <span class="newt-checkgroup__description"
          ><slot name="description"></slot
        ></span>
      </span>
    </label>`
  }
}

define("newt-checkbox", NewtCheckbox)

declare global {
  interface HTMLElementTagNameMap {
    "newt-checkbox": NewtCheckbox
  }
}
