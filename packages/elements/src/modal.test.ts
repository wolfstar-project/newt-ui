import { beforeEach, describe, expect, it, vi } from "vitest"

import { part } from "./base"
import { NewtModal } from "./modal"
import { render, settled } from "./test-utils"

const mount = async (attrs = "") => {
  await render(`<button id="opener">Open</button>
    <newt-modal ${attrs}><h2 slot="title">Delete</h2><p>Body</p><button slot="footer" data-newt-modal-close>Cancel</button></newt-modal>`)
  return part(document, "newt-modal", NewtModal)
}
const dialog = (el: NewtModal) =>
  part(el.shadowRoot!, "dialog", HTMLDialogElement)
const inShadow = (el: NewtModal, selector: string) =>
  part(el.shadowRoot!, selector, HTMLElement)

describe("newt-modal", () => {
  beforeEach(() => {
    document.body.innerHTML = ""
  })

  it("is closed until it has the open attribute", async () => {
    const el = await mount()
    expect(dialog(el).open).toBe(false)
    el.open = true
    await settled()
    expect(dialog(el).open).toBe(true)
  })

  it("opens at once when it starts with `open`", async () => {
    expect(dialog(await mount("open")).open).toBe(true)
  })

  it("closes from Escape (cancel), the overlay and a close control", async () => {
    for (const close of [
      (el: NewtModal) =>
        dialog(el).dispatchEvent(new Event("cancel", { cancelable: true })),
      (el: NewtModal) =>
        el
          .shadowRoot!.querySelector<HTMLElement>(".newt-modal-overlay")!
          .click(),
      (el: NewtModal) =>
        part(el, "[data-newt-modal-close]", HTMLElement).click(),
    ]) {
      const el = await mount("open")
      const onClose = vi.fn()
      el.addEventListener("close", onClose)
      close(el)
      await settled()
      expect(el.open).toBe(false)
      expect(dialog(el).open).toBe(false)
      expect(onClose).toHaveBeenCalledOnce()
    }
  })

  it("does not close from a press inside the panel", async () => {
    const el = await mount("open")
    inShadow(el, ".newt-modal").click()
    expect(el.open).toBe(true)
  })

  it("gives focus back to the opener", async () => {
    const el = await mount()
    const opener = part(document, "#opener", HTMLElement)
    opener.focus()
    el.open = true
    await settled()
    el.open = false
    await settled()
    expect(document.activeElement).toBe(opener)
  })

  it("names the dialog from `label`, else from the slotted title", async () => {
    expect(
      dialog(await mount('label="Delete channel"')).getAttribute("aria-label")
    ).toBe("Delete channel")
    const el = await mount()
    // jsdom has no `ariaLabelledByElements`, so this takes the text fallback.
    expect(dialog(el).getAttribute("aria-label")).toBe("Delete")
  })

  it("focuses the first slotted control on open", async () => {
    const el = await mount()
    el.open = true
    await settled()
    expect(document.activeElement).toBe(
      part(el, "[data-newt-modal-close]", HTMLElement)
    )
  })

  it("stays open when reopened during the exit animation", async () => {
    const el = await mount("open")
    const panel = part(el.shadowRoot!, ".newt-modal", HTMLElement)
    const style = vi.spyOn(window, "getComputedStyle").mockReturnValue(
      // SAFETY: the element only reads `animationName`.
      // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- partial stand-in
      { animationName: "newt-modal-out" } as CSSStyleDeclaration
    )
    el.open = false
    await settled()
    el.open = true
    await settled()
    panel.dispatchEvent(new Event("animationend"))
    await settled()
    style.mockRestore()
    expect(el.open).toBe(true)
    expect(dialog(el).open).toBe(true)
  })

  it("applies the size modifier", async () => {
    const el = await mount('size="lg"')
    expect(el.shadowRoot!.querySelector(".newt-modal")!.className).toBe(
      "newt-modal newt-modal--lg"
    )
  })
})
