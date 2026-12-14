import { html } from "lit"

import { define, sheet } from "./base"
import { NewtFormElement, emitInput, missing } from "./form"
import { hostCss } from "./static"

import css from "../../cli/registry/html/components/file-upload.css?raw"

/** A drop zone around a native file input: `multiple`, `accept`, `hint`. */
export class NewtFileUpload extends NewtFormElement {
  static override shadowRootOptions = {
    ...NewtFormElement.shadowRootOptions,
    delegatesFocus: true,
  }
  static override styles = [hostCss("block"), sheet(css)]
  static override properties = {
    ...NewtFormElement.properties,
    multiple: { type: Boolean },
    accept: { type: String },
    hint: { type: String },
    dragging: { state: true },
    files: { attribute: false },
  }
  static events = ["input", "change"]

  declare multiple: boolean
  declare accept: string
  declare hint: string
  declare dragging: boolean
  declare files: readonly File[]

  constructor() {
    super()
    this.multiple = false
    this.accept = ""
    this.hint = ""
    this.dragging = false
    this.files = []
  }

  protected override formValue() {
    const data = new FormData()
    for (const file of this.files) data.append(this.name, file)
    return data
  }

  protected override validate() {
    return this.required && !this.files.length
      ? missing("Choose a file.")
      : undefined
  }

  override formResetCallback() {
    this.files = []
  }

  #take(list: FileList | null | undefined) {
    if (this.isDisabled || !list?.length) return
    this.files = this.multiple ? [...list] : [...list].slice(0, 1)
    emitInput(this)
  }

  #onDrag(event: DragEvent, over: boolean) {
    event.preventDefault()
    this.dragging = over && !this.isDisabled
  }

  override render() {
    return html`<div
      part="zone"
      class="newt-upload${
        this.dragging ? " newt-upload--dragging" : ""
      }${this.isDisabled ? " newt-upload--disabled" : ""}"
      @dragover=${(event: DragEvent) => this.#onDrag(event, true)}
      @dragleave=${(event: DragEvent) => this.#onDrag(event, false)}
      @drop=${(event: DragEvent) => {
        this.#onDrag(event, false)
        this.#take(event.dataTransfer?.files)
      }}
    >
      <span class="newt-upload__icon" aria-hidden="true">⇪</span>
      <p class="newt-upload__prompt">
        <slot>Drop files here or</slot>
        <label class="newt-upload__browse">
          browse
          <input
            class="newt-upload__input"
            type="file"
            ?multiple=${this.multiple}
            accept=${this.accept}
            ?disabled=${this.isDisabled}
            @input=${(event: Event) => event.stopPropagation()}
            @change=${(event: Event) => {
              if (event.target instanceof HTMLInputElement)
                this.#take(event.target.files)
            }}
          />
        </label>
      </p>
      <p class="newt-upload__hint" aria-live="polite">
        ${this.files.length ? this.files.map((file) => file.name).join(", ") : this.hint}
      </p>
    </div>`
  }
}

define("newt-file-upload", NewtFileUpload)

declare global {
  interface HTMLElementTagNameMap {
    "newt-file-upload": NewtFileUpload
  }
}
