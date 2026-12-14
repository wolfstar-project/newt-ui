import { NewtFormElement, missing } from "./form"

/** A boolean control: submits `value` (`on`) while `checked`. */
export abstract class NewtCheckableElement extends NewtFormElement {
  static override shadowRootOptions = {
    ...NewtFormElement.shadowRootOptions,
    delegatesFocus: true,
  }
  static override properties = {
    ...NewtFormElement.properties,
    checked: { type: Boolean, reflect: true },
    value: { type: String },
    label: { type: String },
  }
  static events = ["input", "change"]

  declare checked: boolean
  declare value: string
  declare label: string

  #initial: boolean | undefined

  constructor() {
    super()
    this.checked = false
    this.value = "on"
    this.label = ""
  }

  override connectedCallback() {
    super.connectedCallback()
    this.#initial ??= this.checked
  }

  protected override formValue() {
    return this.checked ? this.value : null
  }

  protected override validate() {
    return this.required && !this.checked
      ? missing("Check this box to continue.")
      : undefined
  }

  override formResetCallback() {
    this.checked = this.#initial ?? false
  }

  protected onToggle = (event: Event) => {
    const input = event.target
    if (input instanceof HTMLInputElement) this.checked = input.checked
    // Reflected now: a listener of this `change` may read the attribute.
    this.toggleAttribute("checked", this.checked)
    this.dispatchEvent(new Event("change", { bubbles: true }))
  }
}
