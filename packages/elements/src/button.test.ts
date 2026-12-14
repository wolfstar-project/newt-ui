import { beforeEach, describe, expect, it, vi } from "vitest"

import { part } from "./base"
import { NewtButton } from "./button"
import { render, settled } from "./test-utils"

const mount = async (html: string) => {
  await render(html)
  return part(document, "newt-button", NewtButton)
}
const inner = (el: NewtButton) =>
  part(el.shadowRoot!, "button", HTMLButtonElement)

describe("newt-button", () => {
  beforeEach(() => {
    document.body.innerHTML = ""
  })

  it("renders the registry markup around a slot", async () => {
    const el = await mount(`<newt-button>Save</newt-button>`)
    expect(inner(el).className.trim()).toBe("newt-btn newt-btn--primary")
    expect(el.shadowRoot!.querySelector("slot")).not.toBeNull()
  })

  it("maps variant, size and full to the registry modifiers", async () => {
    const el = await mount(
      `<newt-button variant="danger" size="sm" full></newt-button>`
    )
    expect(inner(el).className.trim()).toBe(
      "newt-btn newt-btn--danger newt-btn--sm newt-btn--full"
    )
    el.setAttribute("variant", "nope")
    await settled()
    expect(inner(el).className).toContain("newt-btn--primary")
  })

  it("stays focusable and busy while loading, and swallows the click", async () => {
    const el = await mount(`<newt-button loading>Save</newt-button>`)
    const button = inner(el)
    expect(button.disabled).toBe(false)
    expect(button.getAttribute("aria-busy")).toBe("true")
    expect(button.querySelector(".newt-btn__dots")).not.toBeNull()
    const spy = vi.fn()
    el.addEventListener("click", spy)
    button.click()
    await settled()
    expect(spy).not.toHaveBeenCalled()
    el.loading = false
    await settled()
    expect(button.hasAttribute("aria-busy")).toBe(false)
    expect(button.querySelector(".newt-btn__dots")).toBeNull()
    button.click()
    await settled()
    expect(spy).toHaveBeenCalledOnce()
  })

  it("disables the inner button", async () => {
    const el = await mount(`<newt-button disabled></newt-button>`)
    expect(inner(el).disabled).toBe(true)
  })

  it("submits and resets the enclosing form by type", async () => {
    await render(
      `<form><newt-button type="submit">Go</newt-button><newt-button type="reset">Reset</newt-button></form>`
    )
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

  it("renders a link with href, and drops the href while disabled", async () => {
    const el = await mount(
      `<newt-button href="/docs" target="_blank">Docs</newt-button>`
    )
    const link = () => part(el.shadowRoot!, "a", HTMLAnchorElement)
    expect(link().getAttribute("href")).toBe("/docs")
    expect(link().getAttribute("rel")).toBe("noreferrer")
    el.disabled = true
    await settled()
    expect(link().hasAttribute("href")).toBe(false)
    expect(link().getAttribute("aria-disabled")).toBe("true")
  })

  it("names an icon-only button from its label", async () => {
    const el = await mount(
      `<newt-button size="icon" label="Close">×</newt-button>`
    )
    expect(inner(el).getAttribute("aria-label")).toBe("Close")
    expect(inner(el).className).toContain("newt-btn--icon")
  })
})
