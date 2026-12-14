import { afterEach, describe, expect, it, vi } from "vitest"

import { formValues, validities } from "./test-setup"
import "./radio"

function mount(group = "") {
  document.body.innerHTML = `<form><newt-radio-group name="mode" label="Input mode" ${group}>
    <newt-radio value="voice">Voice</newt-radio>
    <newt-radio value="ptt">Push to talk</newt-radio>
    <newt-radio value="off" disabled>Off</newt-radio>
  </newt-radio-group></form>`
  const el = document.querySelector("newt-radio-group")
  if (!el) throw new Error("not mounted")
  const radios = [...document.querySelectorAll("newt-radio")]
  const button = (i: number) =>
    radios[i]?.shadowRoot?.querySelector<HTMLElement>(".newt-radio")
  return { el, radios, button }
}

const radio = (radios: Element[], index: number) => {
  const found = radios[index]
  if (!found) throw new Error(`no radio ${index}`)
  return found
}

const press = (target: Element, name: string) =>
  target.dispatchEvent(
    new KeyboardEvent("keydown", { key: name, bubbles: true })
  )

afterEach(() => {
  document.body.innerHTML = ""
})

describe("newt-radio-group", () => {
  it("is a labelled radiogroup of radios", () => {
    const { el, button } = mount()
    const group = el.shadowRoot?.querySelector(".newt-radio-group")
    expect(group?.getAttribute("role")).toBe("radiogroup")
    expect(group?.getAttribute("aria-label")).toBe("Input mode")
    expect(button(0)?.getAttribute("role")).toBe("radio")
  })

  it("makes the selected radio the tab stop", () => {
    const { button } = mount(`value="ptt"`)
    expect(button(0)?.getAttribute("aria-checked")).toBe("false")
    expect(button(1)?.getAttribute("aria-checked")).toBe("true")
    expect(button(1)?.getAttribute("tabindex")).toBe("0")
    expect(button(0)?.getAttribute("tabindex")).toBe("-1")
  })

  it("falls back to the first enabled radio as tab stop", () => {
    const { button } = mount()
    expect(button(0)?.getAttribute("tabindex")).toBe("0")
    expect(button(1)?.getAttribute("tabindex")).toBe("-1")
  })

  it("selects on click, with input and change", () => {
    const { el, radios, button } = mount()
    const onChange = vi.fn()
    const onInput = vi.fn()
    el.addEventListener("change", onChange)
    el.addEventListener("input", onInput)
    radios[1]?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    expect(el.value).toBe("ptt")
    expect(button(1)?.getAttribute("aria-checked")).toBe("true")
    expect(formValues.get(el)).toBe("ptt")
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onInput).toHaveBeenCalledTimes(1)
  })

  it("ignores a disabled radio", () => {
    const { el, radios } = mount()
    radios[2]?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    expect(el.value).toBe("")
  })

  it("moves with the arrow keys, wrapping and skipping disabled", () => {
    const { el, radios } = mount(`value="voice"`)
    press(radio(radios, 0), "ArrowDown")
    expect(el.value).toBe("ptt")
    press(radio(radios, 1), "ArrowDown")
    expect(el.value).toBe("voice")
    press(radio(radios, 0), "ArrowUp")
    expect(el.value).toBe("ptt")
    press(radio(radios, 1), "Home")
    expect(el.value).toBe("voice")
    press(radio(radios, 0), "End")
    expect(el.value).toBe("ptt")
  })

  it("is invalid while required and empty", () => {
    const { el, radios } = mount("required")
    expect(validities.get(el)).toEqual({ valueMissing: true })
    radios[0]?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    expect(validities.get(el)).toEqual({})
  })

  it("resets to the value attribute", () => {
    const { el, radios } = mount(`value="voice"`)
    radios[1]?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    expect(el.value).toBe("ptt")
    el.formResetCallback()
    expect(el.value).toBe("voice")
  })
})
