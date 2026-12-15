/**
 * jsdom implements neither `<dialog>.showModal()` nor the form half of
 * `ElementInternals`. These stand-ins keep the element logic testable; what
 * they stand in for (focus trap, top layer, submission, validity UI) is NOT
 * covered here and needs a real browser.
 */
HTMLDialogElement.prototype.showModal = function showModal() {
  this.setAttribute("open", "")
}
HTMLDialogElement.prototype.close = function close() {
  this.removeAttribute("open")
}

export const formValues = new WeakMap<Element, unknown>()
export const validities = new WeakMap<Element, ValidityStateFlags>()

HTMLElement.prototype.attachInternals = function attachInternals() {
  const valid = () => !Object.keys(validities.get(this) ?? {}).length
  const internals: Pick<
    ElementInternals,
    "setFormValue" | "setValidity" | "checkValidity" | "reportValidity" | "form"
  > = {
    setFormValue: (value) => {
      formValues.set(this, value)
    },
    setValidity: (flags) => {
      validities.set(this, flags ?? {})
    },
    checkValidity: valid,
    reportValidity: valid,
    form: this.closest("form"),
  }
  // SAFETY: only the members above are used by the elements under test.
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- partial stand-in
  return internals as ElementInternals
}
