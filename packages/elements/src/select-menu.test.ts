import { beforeEach, describe, expect, it, vi } from "vitest"

import { part } from "./base"
import { NewtSelectMenu } from "./select-menu"
import { formValues, validities } from "./test-setup"
import { render, settled } from "./test-utils"

const mount = async (attrs = "") => {
  await render(`<form><newt-select-menu name="region" placeholder="Pick one" ${attrs}>
    <newt-option value="eu">Europe</newt-option>
    <newt-option value="us" disabled>US</newt-option>
    <newt-option value="as">Asia</newt-option>
  </newt-select-menu></form>`)
  return part(document, "newt-select-menu", NewtSelectMenu)
}
const trigger = (el: NewtSelectMenu) =>
  part(el.shadowRoot!, "button", HTMLButtonElement)
const options = (el: NewtSelectMenu) => [
  ...el.shadowRoot!.querySelectorAll<HTMLElement>("[role=option]"),
]
const key = (el: NewtSelectMenu, k: string) =>
  trigger(el).dispatchEvent(
    new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true })
  )
const tick = () => new Promise((resolve) => setTimeout(resolve))

describe("newt-select-menu", () => {
  beforeEach(() => {
    document.body.innerHTML = ""
  })

  it("renders a combobox with one option per newt-option", async () => {
    const el = await mount()
    expect(trigger(el).getAttribute("role")).toBe("combobox")
    expect(trigger(el).getAttribute("aria-expanded")).toBe("false")
    expect(options(el)).toHaveLength(3)
    expect(
      el.shadowRoot!.querySelector(".newt-select-menu__value")!.textContent
    ).toBe("Pick one")
  })

  it("shows the preselected option and exposes it as the form value", async () => {
    const el = await mount('value="as"')
    expect(el.value).toBe("as")
    expect(
      el.shadowRoot!.querySelector(".newt-select-menu__value")!.textContent
    ).toBe("Asia")
    expect(formValues.get(el)).toBe("as")
  })

  it("opens with the keyboard, skips disabled options and selects with Enter", async () => {
    const el = await mount()
    const onChange = vi.fn()
    el.addEventListener("change", onChange)
    key(el, "ArrowDown")
    await settled()
    expect(trigger(el).getAttribute("aria-expanded")).toBe("true")
    expect(trigger(el).getAttribute("aria-activedescendant")).toBe("option-0")
    key(el, "ArrowDown")
    await settled()
    expect(trigger(el).getAttribute("aria-activedescendant")).toBe("option-2")
    key(el, "Enter")
    await settled()
    expect(el.value).toBe("as")
    expect(trigger(el).getAttribute("aria-expanded")).toBe("false")
    expect(onChange).toHaveBeenCalledOnce()
  })

  it("closes on Escape without changing the value", async () => {
    const el = await mount('value="eu"')
    key(el, "ArrowDown")
    await settled()
    key(el, "ArrowDown")
    await settled()
    key(el, "Escape")
    await settled()
    expect(el.value).toBe("eu")
    expect(trigger(el).getAttribute("aria-expanded")).toBe("false")
  })

  it("jumps with Home and End over disabled options", async () => {
    const el = await mount()
    key(el, "ArrowDown")
    await settled()
    key(el, "End")
    await settled()
    expect(trigger(el).getAttribute("aria-activedescendant")).toBe("option-2")
    key(el, "Home")
    await settled()
    expect(trigger(el).getAttribute("aria-activedescendant")).toBe("option-0")
  })

  it("selects by typeahead", async () => {
    const el = await mount()
    key(el, "a")
    await settled()
    expect(el.value).toBe("as")
    await tick()
  })

  it("ignores a click on a disabled option and picks an enabled one", async () => {
    const el = await mount()
    trigger(el).click()
    options(el)[1]?.click()
    expect(el.value).toBe("")
    options(el)[0]?.click()
    expect(el.value).toBe("eu")
  })

  it("takes `selected` from options that arrive after the menu", async () => {
    document.body.innerHTML = `<newt-select-menu></newt-select-menu>`
    const el = part(document, "newt-select-menu", NewtSelectMenu)
    el.append(
      Object.assign(document.createElement("newt-option"), {
        textContent: "Europe",
      })
    )
    const late = Object.assign(document.createElement("newt-option"), {
      textContent: "Asia",
    })
    late.setAttribute("selected", "")
    el.append(late)
    await tick()
    expect(el.value).toBe("Asia")
  })

  it("marks a required trigger with aria-required=true", async () => {
    expect(trigger(await mount("required")).getAttribute("aria-required")).toBe(
      "true"
    )
    expect(trigger(await mount()).hasAttribute("aria-required")).toBe(false)
  })

  it("closes on a click outside", async () => {
    const el = await mount()
    trigger(el).click()
    document.body.click()
    expect(trigger(el).getAttribute("aria-expanded")).toBe("false")
  })

  it("reports a missing value when required", async () => {
    const el = await mount("required")
    expect(validities.get(el)).toMatchObject({ valueMissing: true })
    el.value = "eu"
    await settled()
    expect(validities.get(el)).toEqual({})
  })

  it("resets to the initial value and restores a saved one", async () => {
    const el = await mount('value="eu"')
    el.value = "as"
    await settled()
    el.formResetCallback()
    expect(el.value).toBe("eu")
    el.formStateRestoreCallback("as")
    expect(el.value).toBe("as")
  })

  it("rebuilds the listbox when options change", async () => {
    const el = await mount()
    el.append(
      Object.assign(document.createElement("newt-option"), {
        textContent: "Africa",
      })
    )
    await tick()
    expect(options(el)).toHaveLength(4)
  })

  it("keeps working after it is moved", async () => {
    const el = await mount()
    const form = el.parentElement
    document.body.append(el)
    form?.remove()
    el.append(
      Object.assign(document.createElement("newt-option"), {
        textContent: "Africa",
      })
    )
    await tick()
    expect(options(el)).toHaveLength(4)
    trigger(el).click()
    document.body.click()
    expect(trigger(el).getAttribute("aria-expanded")).toBe("false")
  })

  it("does not open while disabled", async () => {
    const el = await mount("disabled")
    expect(trigger(el).disabled).toBe(true)
    key(el, "ArrowDown")
    await settled()
    expect(trigger(el).getAttribute("aria-expanded")).toBe("false")
  })
})
