import { beforeEach, describe, expect, it, vi } from "vitest"

import { part } from "./base"
import { NewtButton } from "./button"

const mount = (html: string) => {
  document.body.innerHTML = html
  return part(document, "newt-button", NewtButton)
}
const inner = (el: NewtButton) => part(el, "button", HTMLButtonElement)

describe("newt-button", () => {
  beforeEach(() => {
    document.body.innerHTML = ""
  })

  it("renders the registry markup and moves its children into the label", () => {
    const el = mount(`<newt-button>Save <b>now</b></newt-button>`)
    expect(inner(el).className).toBe("newt-btn newt-btn--primary")
    const label = part(el, ".newt-btn__label", HTMLElement)
    expect(label.innerHTML).toBe("Save <b>now</b>")
    expect(el.childNodes).toHaveLength(1)
  })

  it("moves children that arrive later into the label", async () => {
    const el = mount(`<newt-button></newt-button>`)
    el.append("Late")
    await new Promise((resolve) => setTimeout(resolve))
    expect(part(el, ".newt-btn__label", HTMLElement).textContent).toBe("Late")
  })

  it("adopts markup that is already there instead of building it twice", () => {
    const el = mount(
      `<newt-button><button class="newt-btn newt-btn--secondary" type="button"><span class="newt-btn__label">Saved</span></button></newt-button>`
    )
    expect(el.querySelectorAll("button")).toHaveLength(1)
    expect(part(el, ".newt-btn__label", HTMLElement).textContent).toBe("Saved")
    expect(inner(el).className).toBe("newt-btn newt-btn--primary")
  })

  it("keeps classes the author added to the button", () => {
    const el = mount(
      `<newt-button variant="danger"><button class="newt-btn mt-4 w-full" type="button"><span class="newt-btn__label">Go</span></button></newt-button>`
    )
    expect(inner(el).className).toBe("newt-btn mt-4 w-full newt-btn--danger")
    el.setAttribute("variant", "success")
    expect(inner(el).className).toBe("newt-btn mt-4 w-full newt-btn--success")
  })

  it("is a wrapper with no box of its own", () => {
    expect(mount(`<newt-button>Save</newt-button>`).style.display).toBe(
      "contents"
    )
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

  it("submits and resets the enclosing form by type, with no code of its own", () => {
    document.body.innerHTML = `<form><input name="a" value="x"><newt-button type="submit" name="go" value="1">Go</newt-button><newt-button type="reset">Reset</newt-button></form>`
    const form = part(document, "form", HTMLFormElement)
    const submitter = vi.fn((event: SubmitEvent) => {
      event.preventDefault()
      return event.submitter
    })
    form.addEventListener("submit", submitter)
    inner(part(form, "newt-button[type=submit]", NewtButton)).click()
    expect(submitter).toHaveBeenCalledOnce()
    expect(submitter.mock.results[0]?.value).toBe(
      part(form, "button[name=go]", HTMLButtonElement)
    )
    const input = part(form, "input", HTMLInputElement)
    input.value = "changed"
    inner(part(form, "newt-button[type=reset]", NewtButton)).click()
    expect(input.value).toBe("x")
  })

  it("does not submit while loading", () => {
    document.body.innerHTML = `<form><newt-button type="submit" loading>Go</newt-button></form>`
    const form = part(document, "form", HTMLFormElement)
    const onSubmit = vi.fn((event: Event) => event.preventDefault())
    form.addEventListener("submit", onSubmit)
    inner(part(form, "newt-button", NewtButton)).click()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it("is disabled by an enclosing fieldset without any callback", () => {
    document.body.innerHTML = `<fieldset disabled><newt-button>Go</newt-button></fieldset>`
    expect(
      part(document, "button", HTMLButtonElement).matches(":disabled")
    ).toBe(true)
  })
})
