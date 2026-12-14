import type { PropertyDeclaration } from "lit"

import { NewtElement } from "./base"

/** A failed constraint, as `ElementInternals.setValidity` takes it. */
export interface Invalid {
  flags: ValidityStateFlags
  message: string
}

/** The constraint every `required` element shares. */
export const missing = (message: string): Invalid => ({
  flags: { valueMissing: true },
  message,
})

/**
 * A form-associated element. The subclass says what it submits (`formValue`)
 * and when it is invalid (`validate`); both are pushed to `ElementInternals`
 * as soon as a property changes, not on the next render, so a submit that
 * follows an assignment sees the new value.
 */
export abstract class NewtFormElement extends NewtElement {
  static formAssociated = true

  static override properties = {
    name: { type: String, reflect: true },
    disabled: { type: Boolean, reflect: true },
    required: { type: Boolean, reflect: true },
    fieldsetDisabled: { state: true },
  }

  declare name: string
  declare disabled: boolean
  declare required: boolean
  declare fieldsetDisabled: boolean

  protected readonly internals: ElementInternals = this.attachInternals()

  /**
   * Set on first connection. Until then a subclass is still being built, and
   * its `formValue` and `validate` cannot be called.
   */
  protected live = false

  override connectedCallback() {
    super.connectedCallback()
    this.live = true
    this.syncForm()
  }

  constructor() {
    super()
    this.name = ""
    this.disabled = false
    this.required = false
    this.fieldsetDisabled = false
  }

  /** Disabled by its own attribute or by an ancestor `<fieldset disabled>`. */
  get isDisabled() {
    return this.disabled || this.fieldsetDisabled
  }

  get form() {
    return this.internals.form
  }
  get validity() {
    return this.internals.validity
  }
  get validationMessage() {
    return this.internals.validationMessage
  }
  checkValidity() {
    return this.internals.checkValidity()
  }
  reportValidity() {
    return this.internals.reportValidity()
  }

  /** What the element contributes to the form; `null` for nothing. */
  protected formValue(): string | FormData | null {
    return null
  }

  /** The failed constraint, or nothing when the value is valid. */
  protected validate(): Invalid | undefined {
    return undefined
  }

  /** The focusable node the browser points its validation bubble at. */
  protected get validityAnchor(): HTMLElement | undefined {
    return (
      this.shadowRoot?.querySelector<HTMLElement>(
        "input, button, textarea, [tabindex]"
      ) ?? undefined
    )
  }

  protected syncForm() {
    this.internals.setFormValue(this.formValue())
    const invalid = this.validate()
    if (invalid) {
      this.internals.setValidity(
        invalid.flags,
        invalid.message,
        this.validityAnchor
      )
    } else this.internals.setValidity({})
  }

  // oxlint-disable anti-slop/no-unknown-parameters -- `LitElement`'s own signature

  override requestUpdate(
    name?: PropertyKey,
    oldValue?: unknown,
    options?: PropertyDeclaration
  ) {
    super.requestUpdate(name, oldValue, options)
    if (this.live) this.syncForm()
  }
  // oxlint-enable anti-slop/no-unknown-parameters

  protected override updated(_changed: Map<PropertyKey, unknown>) {
    // The anchor exists only after a render.
    this.syncForm()
  }

  formDisabledCallback(disabled: boolean) {
    this.fieldsetDisabled = disabled
  }

  /** Puts the value back to what the markup declared. */
  formResetCallback() {}

  formStateRestoreCallback(_state: string | File | FormData | null) {}
}

/** `input` crosses shadow roots like a native one; `change` does not. */
export function emitInput(el: Element) {
  el.dispatchEvent(new Event("input", { bubbles: true, composed: true }))
  el.dispatchEvent(new Event("change", { bubbles: true }))
}
