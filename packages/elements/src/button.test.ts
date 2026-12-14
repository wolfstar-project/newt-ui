import { beforeEach, describe, expect, it, vi } from "vitest"

import { part } from "./base"
import { NewtButton } from "./button"

const mount = (html: string) => {
  document.body.innerHTML = html
  return part(document, "newt-button", NewtButton)
}
const inner = (el: NewtButton) =>
  part(el.shadowRoot!, "button", HTMLButtonElement)

describe("newt-button", () => {
  beforeEach(() => {
    document.body.innerHTML = ""
  })

  it("renders the registry markup around a slot", () => {
    const el = mount(`<newt-button>Save</newt-button>`)
    expect(inner(el).className).toBe("newt-btn newt-btn--primary")
    expect(el.shadowRoot!.querySelector("slot")).not.toBeNull()
  })

  it("maps variant, size and full to the registry modifiers", () => {
    const el = mount(
      `<newt-button variant="danger" size="sm" full></newt-button>`
    )
    expect(inner(el).className).toBe(
      "newt-btn newt-btn--danger newt-btn--sm newt-btn--full"
    )
    el.setAttribute("variant", "nope")
    expect(inner(el).className).toContain("newt-btn--primary")
  })

  it("stays focusable and busy while loading, and swallows the click", () => {
    const el = mount(`<newt-button loading>Save</newt-button>`)
    const button = inner(el)
    expect(button.disabled).toBe(false)
    expect(button.getAttribute("aria-busy")).toBe("true")
    expect(button.querySelector(".newt-btn__dots")).not.toBeNull()
    const spy = vi.fn()
    el.addEventListener("click", spy)
    button.click()
    expect(spy).not.toHaveBeenCalled()
    el.loading = false
    expect(button.hasAttribute("aria-busy")).toBe(false)
    expect(button.querySelector(".newt-btn__dots")).toBeNull()
    button.click()
    expect(spy).toHaveBeenCalledOnce()
  })

  it("disables the inner button", () => {
    const el = mount(`<newt-button disabled></newt-button>`)
    expect(inner(el).disabled).toBe(true)
  })

  it("submits and resets the enclosing form by type", () => {
    document.body.innerHTML = `<form><newt-button type="submit">Go</newt-button><newt-button type="reset">Reset</newt-button></form>`
    const form = part(document, "form", HTMLFormElement)
    const requestSubmit = vi
      .spyOn(form, "requestSubmit")
      .mockImplementation(() => {})
    const reset = vi.spyOn(form, "reset").mockImplementation(() => {})
    inner(part(form, "newt-button[type=submit]", NewtButton)).click()
    inner(part(form, "newt-button[type=reset]", NewtButton)).click()
    expect(requestSubmit).toHaveBeenCalledOnce()
    expect(reset).toHaveBeenCalledOnce()
  })
})
