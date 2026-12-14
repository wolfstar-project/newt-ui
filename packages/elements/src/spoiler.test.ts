import { afterEach, describe, expect, it, vi } from "vitest"

import "./spoiler"

function mount(html = `<newt-spoiler>secret</newt-spoiler>`) {
  document.body.innerHTML = html
  const el = document.querySelector("newt-spoiler")
  if (!el) throw new Error("not mounted")
  const chip = el.shadowRoot?.querySelector<HTMLElement>(".newt-spoiler")
  if (!chip) throw new Error("no chip")
  return { el, chip }
}

afterEach(() => {
  document.body.innerHTML = ""
})

describe("newt-spoiler", () => {
  it("is a button with a label while hidden", () => {
    const { chip } = mount()
    expect(chip.getAttribute("role")).toBe("button")
    expect(chip.getAttribute("tabindex")).toBe("0")
    expect(chip.getAttribute("aria-label")).toBe("Spoiler, click to reveal")
    expect(
      chip.querySelector(".newt-spoiler__content")?.hasAttribute("inert")
    ).toBe(true)
  })

  it("uses the label attribute", () => {
    const { chip } = mount(`<newt-spoiler label="Révéler">x</newt-spoiler>`)
    expect(chip.getAttribute("aria-label")).toBe("Révéler")
  })

  it("reveals on click and fires change", () => {
    const { el, chip } = mount()
    const onChange = vi.fn()
    el.addEventListener("change", onChange)
    chip.click()
    expect(el.hasAttribute("revealed")).toBe(true)
    expect(chip.classList.contains("newt-spoiler--revealed")).toBe(true)
    expect(chip.hasAttribute("role")).toBe(false)
    expect(
      chip.querySelector(".newt-spoiler__content")?.hasAttribute("inert")
    ).toBe(false)
    expect(onChange).toHaveBeenCalledTimes(1)
  })

  it("reveals on Enter and Space, and hides again on a click", () => {
    const { el, chip } = mount()
    chip.dispatchEvent(
      new KeyboardEvent("keydown", { key: " ", bubbles: true })
    )
    expect(el.hasAttribute("revealed")).toBe(true)
    chip.click()
    expect(el.hasAttribute("revealed")).toBe(false)
    chip.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Enter", bubbles: true })
    )
    expect(el.hasAttribute("revealed")).toBe(true)
  })

  it("can start revealed", () => {
    const { chip } = mount(`<newt-spoiler revealed>x</newt-spoiler>`)
    expect(chip.hasAttribute("role")).toBe(false)
  })
})
