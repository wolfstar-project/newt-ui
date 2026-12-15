import { beforeEach, describe, expect, it, vi } from "vitest"

import { part } from "./base"
import { NewtSelectMenu } from "./select-menu"
import { formValues, validities } from "./test-setup"

const mount = (attrs = "") => {
  document.body.innerHTML = `<form><newt-select-menu name="region" placeholder="Pick one" ${attrs}>
    <newt-option value="eu">Europe</newt-option>
    <newt-option value="us" disabled>US</newt-option>
    <newt-option value="as">Asia</newt-option>
  </newt-select-menu></form>`
  return part(document, "newt-select-menu", NewtSelectMenu)
}
const trigger = (el: NewtSelectMenu) => part(el, "button", HTMLButtonElement)
const options = (el: NewtSelectMenu) => [
  ...el.querySelectorAll<HTMLElement>("[role=option]"),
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

  it("renders a combobox with one option per newt-option", () => {
    const el = mount()
    expect(trigger(el).getAttribute("role")).toBe("combobox")
    expect(trigger(el).getAttribute("aria-expanded")).toBe("false")
    expect(options(el)).toHaveLength(3)
    expect(part(el, ".newt-select-menu__value", HTMLElement).textContent).toBe(
      "Pick one"
    )
  })

  it("hides the author's options and points aria-controls at the listbox", () => {
    const el = mount()
    for (const option of el.querySelectorAll("newt-option")) {
      expect(option instanceof HTMLElement && option.hidden).toBe(true)
    }
    const listbox = document.getElementById(
      trigger(el).getAttribute("aria-controls") ?? ""
    )
    expect(listbox).toBe(part(el, "[role=listbox]", HTMLElement))
  })

  it("gives two menus different ids", () => {
    document.body.innerHTML = `<newt-select-menu><newt-option>A</newt-option></newt-select-menu><newt-select-menu><newt-option>B</newt-option></newt-select-menu>`
    const [a, b] = [...document.querySelectorAll("[role=listbox]")]
    expect(a?.id).not.toBe(b?.id)
    const ids = [...document.querySelectorAll("[id]")].map((el) => el.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it("does not rebuild forever when its own listbox changes", async () => {
    const el = mount()
    const list = part(el, "[role=listbox]", HTMLElement)
    const first = list.firstElementChild
    await tick()
    await tick()
    expect(list.firstElementChild).toBe(first)
  })

  it("shows the preselected option and exposes it as the form value", () => {
    const el = mount('value="as"')
    expect(el.value).toBe("as")
    expect(part(el, ".newt-select-menu__value", HTMLElement).textContent).toBe(
      "Asia"
    )
    expect(formValues.get(el)).toBe("as")
  })

  it("opens with the keyboard, skips disabled options and selects with Enter", () => {
    const el = mount()
    const onChange = vi.fn()
    el.addEventListener("change", onChange)
    key(el, "ArrowDown")
    expect(trigger(el).getAttribute("aria-expanded")).toBe("true")
    expect(trigger(el).getAttribute("aria-activedescendant")).toBe(
      options(el)[0]?.id
    )
    key(el, "ArrowDown")
    expect(trigger(el).getAttribute("aria-activedescendant")).toBe(
      options(el)[2]?.id
    )
    key(el, "Enter")
    expect(el.value).toBe("as")
    expect(trigger(el).getAttribute("aria-expanded")).toBe("false")
    expect(onChange).toHaveBeenCalledOnce()
  })

  it("closes on Escape without changing the value", () => {
    const el = mount('value="eu"')
    key(el, "ArrowDown")
    key(el, "ArrowDown")
    key(el, "Escape")
    expect(el.value).toBe("eu")
    expect(trigger(el).getAttribute("aria-expanded")).toBe("false")
  })

  it("jumps with Home and End over disabled options", () => {
    const el = mount()
    key(el, "ArrowDown")
    key(el, "End")
    expect(trigger(el).getAttribute("aria-activedescendant")).toBe(
      options(el)[2]?.id
    )
    key(el, "Home")
    expect(trigger(el).getAttribute("aria-activedescendant")).toBe(
      options(el)[0]?.id
    )
  })

  it("selects by typeahead", async () => {
    const el = mount()
    key(el, "a")
    expect(el.value).toBe("as")
    await tick()
  })

  it("ignores a click on a disabled option and picks an enabled one", () => {
    const el = mount()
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

  it("marks a required trigger with aria-required=true", () => {
    expect(trigger(mount("required")).getAttribute("aria-required")).toBe(
      "true"
    )
    expect(trigger(mount()).hasAttribute("aria-required")).toBe(false)
  })

  it("closes on a click outside", () => {
    const el = mount()
    trigger(el).click()
    document.body.click()
    expect(trigger(el).getAttribute("aria-expanded")).toBe("false")
  })

  it("reports a missing value when required", () => {
    const el = mount("required")
    expect(validities.get(el)).toMatchObject({ valueMissing: true })
    el.value = "eu"
    expect(validities.get(el)).toEqual({})
  })

  it("resets to the initial value and restores a saved one", () => {
    const el = mount('value="eu"')
    el.value = "as"
    el.formResetCallback()
    expect(el.value).toBe("eu")
    el.formStateRestoreCallback("as")
    expect(el.value).toBe("as")
  })

  it("rebuilds the listbox when options change", async () => {
    const el = mount()
    el.append(
      Object.assign(document.createElement("newt-option"), {
        textContent: "Africa",
      })
    )
    await tick()
    expect(options(el)).toHaveLength(4)
  })

  it("keeps working after it is moved", async () => {
    const el = mount()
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

  it("does not open while disabled", () => {
    const el = mount("disabled")
    expect(trigger(el).disabled).toBe(true)
    key(el, "ArrowDown")
    expect(trigger(el).getAttribute("aria-expanded")).toBe("false")
  })

  it("lets a framework set value and disabled as properties on an option", () => {
    const el = mount()
    const option = part(el, "newt-option[value=eu]", HTMLElement)
    Object.assign(option, { value: "africa", disabled: true })
    expect(option.getAttribute("value")).toBe("africa")
    expect(option.hasAttribute("disabled")).toBe(true)
  })
})
