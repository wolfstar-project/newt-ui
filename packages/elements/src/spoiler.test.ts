import { afterEach, describe, expect, it, vi } from "vitest"

import "./spoiler"
import { render, settled } from "./test-utils"

async function mount(html = `<newt-spoiler>secret</newt-spoiler>`) {
  await render(html)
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
  it("is a button with a label while hidden", async () => {
    const { chip } = await mount()
    expect(chip.getAttribute("role")).toBe("button")
    expect(chip.getAttribute("tabindex")).toBe("0")
    expect(chip.getAttribute("aria-label")).toBe("Spoiler, click to reveal")
    expect(
      chip.querySelector(".newt-spoiler__content")?.hasAttribute("inert")
    ).toBe(true)
  })

  it("uses the label attribute", async () => {
    const { chip } = await mount(
      `<newt-spoiler label="Révéler">x</newt-spoiler>`
    )
    expect(chip.getAttribute("aria-label")).toBe("Révéler")
  })

  it("reveals on click and fires change", async () => {
    const { el, chip } = await mount()
    const onChange = vi.fn()
    el.addEventListener("change", onChange)
    chip.click()
    await settled()
    expect(el.hasAttribute("revealed")).toBe(true)
    expect(chip.classList.contains("newt-spoiler--revealed")).toBe(true)
    expect(chip.hasAttribute("role")).toBe(false)
    expect(
      chip.querySelector(".newt-spoiler__content")?.hasAttribute("inert")
    ).toBe(false)
    expect(onChange).toHaveBeenCalledTimes(1)
  })

  it("reveals on Enter and Space, and hides again on a click", async () => {
    const { el, chip } = await mount()
    chip.dispatchEvent(
      new KeyboardEvent("keydown", { key: " ", bubbles: true })
    )
    await settled()
    expect(el.hasAttribute("revealed")).toBe(true)
    chip.click()
    await settled()
    expect(el.hasAttribute("revealed")).toBe(false)
    chip.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Enter", bubbles: true })
    )
    await settled()
    expect(el.hasAttribute("revealed")).toBe(true)
  })

  it("can start revealed", async () => {
    const { chip } = await mount(`<newt-spoiler revealed>x</newt-spoiler>`)
    expect(chip.hasAttribute("role")).toBe(false)
  })
})
