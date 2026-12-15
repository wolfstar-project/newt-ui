import { html } from "lit"

import { define, sheet } from "./base"
import { NewtFormElement, emitInput, missing } from "./form"
import { hostCss } from "./static"

import css from "../../cli/registry/html/components/tag-input.css?raw"

/**
 * `<newt-tag-input name="tags" value="moderation,music">`. Enter or a comma
 * adds a tag, Backspace on an empty field removes the last one. Each tag is
 * submitted under `name`.
 */
export class NewtTagInput extends NewtFormElement {
  static override shadowRootOptions = {
    ...NewtFormElement.shadowRootOptions,
    delegatesFocus: true,
  }
  static override styles = [hostCss("block"), sheet(css)]
  static override properties = {
    ...NewtFormElement.properties,
    value: { type: String },
    label: { type: String },
    placeholder: { type: String },
  }
  static events = ["input", "change"]

  declare value: string
  declare label: string
  declare placeholder: string

  constructor() {
    super()
    this.value = ""
    this.label = ""
    this.placeholder = ""
  }

  /** The tags, in order. */
  get tags() {
    return this.value
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean)
  }

  protected override formValue() {
    const data = new FormData()
    for (const tag of this.tags) data.append(this.name, tag)
    return data
  }

  protected override validate() {
    return this.required && !this.tags.length
      ? missing("Add at least one tag.")
      : undefined
  }

  override formResetCallback() {
    this.value = this.getAttribute("value") ?? ""
  }

  #set(tags: readonly string[]) {
    const value = [...new Set(tags)].join(",")
    if (value === this.value) return
    this.value = value
    emitInput(this)
  }

  add(text: string) {
    const parts = text.split(/[,\n]/).map((tag) => tag.trim())
    this.#set([...this.tags, ...parts.filter(Boolean)])
  }

  removeTag(tag: string) {
    this.#set(this.tags.filter((each) => each !== tag))
  }

  #onKeyDown = (event: KeyboardEvent) => {
    const input = event.target
    if (event.isComposing || !(input instanceof HTMLInputElement)) return
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault()
      this.add(input.value)
      input.value = ""
    } else if (event.key === "Backspace" && input.value === "") {
      this.#set(this.tags.slice(0, -1))
    }
  }

  override render() {
    return html`<div
      part="field"
      class="newt-tag-input${this.isDisabled ? " newt-tag-input--disabled" : ""}"
    >
      ${this.tags.map(
        (tag) =>
          html`<span part="tag" class="newt-tag-input__tag"
            >${tag}<button
              class="newt-tag-input__remove"
              type="button"
              aria-label="Remove ${tag}"
              ?disabled=${this.isDisabled}
              @click=${() => this.removeTag(tag)}
            >
              ×
            </button></span
          >`
      )}<input
        class="newt-tag-input__input"
        type="text"
        placeholder=${this.placeholder}
        aria-label=${this.label || "Tags"}
        ?disabled=${this.isDisabled}
        @input=${(event: Event) => event.stopPropagation()}
        @keydown=${this.#onKeyDown}
        @paste=${(event: ClipboardEvent) => {
          const text = event.clipboardData?.getData("text") ?? ""
          if (!/[,\n]/.test(text)) return
          event.preventDefault()
          this.add(text)
        }}
      />
    </div>`
  }
}

define("newt-tag-input", NewtTagInput)

declare global {
  interface HTMLElementTagNameMap {
    "newt-tag-input": NewtTagInput
  }
}
