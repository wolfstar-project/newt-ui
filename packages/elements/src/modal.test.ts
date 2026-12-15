import { beforeEach, describe, expect, it, vi } from "vitest"

import { part } from "./base"
import { NewtModal } from "./modal"

const mount = (attrs = "") => {
  document.body.innerHTML = `<button id="opener">Open</button>
    <newt-modal ${attrs}><h2 slot="title">Delete</h2><p>Body</p><button slot="footer" data-newt-modal-close>Cancel</button></newt-modal>`
  return part(document, "newt-modal", NewtModal)
}
const dialog = (el: NewtModal) => part(el, "dialog", HTMLDialogElement)
const inside = (el: NewtModal, selector: string) =>
  part(el, selector, HTMLElement)

describe("newt-modal", () => {
  beforeEach(() => {
    document.body.innerHTML = ""
  })

  it("is closed until it has the open attribute", () => {
    const el = mount()
    expect(dialog(el).open).toBe(false)
    el.open = true
    expect(dialog(el).open).toBe(true)
  })

  it("opens at once when it starts with `open`", () => {
    expect(dialog(mount("open")).open).toBe(true)
  })

  it("closes from Escape (cancel), the overlay and a close control", () => {
    for (const close of [
      (el: NewtModal) =>
        dialog(el).dispatchEvent(new Event("cancel", { cancelable: true })),
      (el: NewtModal) => part(el, ".newt-modal-overlay", HTMLElement).click(),
      (el: NewtModal) =>
        part(el, "[data-newt-modal-close]", HTMLElement).click(),
    ]) {
      const el = mount("open")
      const onClose = vi.fn()
      el.addEventListener("close", onClose)
      close(el)
      expect(el.open).toBe(false)
      expect(dialog(el).open).toBe(false)
      expect(onClose).toHaveBeenCalledOnce()
    }
  })

  it("does not close from a press inside the panel", () => {
    const el = mount("open")
    inside(el, ".newt-modal").click()
    expect(el.open).toBe(true)
  })

  it("gives focus back to the opener", () => {
    const el = mount()
    const opener = part(document, "#opener", HTMLElement)
    opener.focus()
    el.open = true
    el.open = false
    expect(document.activeElement).toBe(opener)
  })

  it("names the dialog by its title with a plain id reference", () => {
    const el = mount()
    const title = inside(el, ".newt-modal__title")
    expect(dialog(el).getAttribute("aria-labelledby")).toBe(title.id)
    expect(title.textContent).toBe("Delete")
    expect(document.getElementById(title.id)).toBe(title)
    expect(dialog(el).hasAttribute("aria-label")).toBe(false)
  })

  it("falls back to `label` when there is no title", () => {
    document.body.innerHTML = `<newt-modal label="Delete channel"><p>Body</p></newt-modal>`
    const el = part(document, "newt-modal", NewtModal)
    expect(dialog(el).getAttribute("aria-label")).toBe("Delete channel")
    expect(dialog(el).hasAttribute("aria-labelledby")).toBe(false)
  })

  it("sorts children into the registry regions by `slot`", () => {
    const el = mount()
    expect(inside(el, ".newt-modal__body").textContent).toBe("Body")
    expect(
      inside(el, ".newt-modal__footer").querySelector("[data-newt-modal-close]")
    ).not.toBeNull()
    // Nothing is left directly on the host but the dialog.
    expect([...el.children]).toEqual([dialog(el)])
  })

  it("hides an empty region and describes the dialog only when it has text", () => {
    const el = mount()
    expect(inside(el, ".newt-modal__description").hidden).toBe(true)
    expect(dialog(el).hasAttribute("aria-describedby")).toBe(false)
    const description = document.createElement("p")
    description.slot = "description"
    description.textContent = "Cannot be undone"
    el.append(description)
    return new Promise<void>((resolve) =>
      setTimeout(() => {
        expect(inside(el, ".newt-modal__description").hidden).toBe(false)
        expect(dialog(el).getAttribute("aria-describedby")).toBe(
          inside(el, ".newt-modal__description").id
        )
        resolve()
      })
    )
  })

  it("gives two modals different ids", () => {
    document.body.innerHTML = `<newt-modal><h2 slot="title">A</h2></newt-modal><newt-modal><h2 slot="title">B</h2></newt-modal>`
    const [a, b] = [...document.querySelectorAll(".newt-modal__title")]
    expect(a?.id).not.toBe(b?.id)
  })

  it("focuses the first slotted control on open", () => {
    const el = mount()
    el.open = true
    expect(document.activeElement).toBe(
      part(el, "[data-newt-modal-close]", HTMLElement)
    )
  })

  it("stays open when reopened during the exit animation", () => {
    const el = mount("open")
    const panel = part(el, ".newt-modal", HTMLElement)
    const style = vi.spyOn(window, "getComputedStyle").mockReturnValue(
      // SAFETY: the element only reads `animationName`.
      // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- partial stand-in
      { animationName: "newt-modal-out" } as CSSStyleDeclaration
    )
    el.open = false
    el.open = true
    panel.dispatchEvent(new Event("animationend"))
    style.mockRestore()
    expect(el.open).toBe(true)
    expect(dialog(el).open).toBe(true)
  })

  it("applies the size modifier", () => {
    const el = mount('size="lg"')
    expect(part(el, ".newt-modal", HTMLElement).className).toBe(
      "newt-modal newt-modal--lg"
    )
  })

  describe("with markup the author wrote", () => {
    const written = `<button id="opener">Open</button>
      <newt-modal><dialog class="newt-modal-frame" aria-labelledby="t" aria-describedby="d">
        <div class="newt-modal-overlay"><div class="newt-modal newt-modal--md" tabindex="-1">
          <div class="newt-modal__header"><div class="newt-modal__title" id="t" role="heading" aria-level="2">Delete</div>
          <div class="newt-modal__description" id="d">Gone for good</div></div>
          <div class="newt-modal__body">Body</div>
          <div class="newt-modal__footer"><button class="newt-btn" data-newt-modal-close>Cancel</button></div>
        </div></div></dialog></newt-modal>`

    it("moves and adds nothing, and leaves the author's ARIA alone", () => {
      document.body.innerHTML = written
      const el = part(document, "newt-modal", NewtModal)
      const before = [...el.querySelectorAll("*")]
      el.open = true
      expect([...el.querySelectorAll("*")]).toEqual(before)
      expect(dialog(el).open).toBe(true)
      expect(dialog(el).getAttribute("aria-labelledby")).toBe("t")
      expect(dialog(el).getAttribute("aria-describedby")).toBe("d")
    })

    it("opens, applies the size and closes from a close control", () => {
      document.body.innerHTML = written.replace(
        "<newt-modal>",
        '<newt-modal size="lg" open>'
      )
      const el = part(document, "newt-modal", NewtModal)
      expect(dialog(el).open).toBe(true)
      expect(inside(el, ".newt-modal").className).toBe(
        "newt-modal newt-modal--lg"
      )
      part(el, "[data-newt-modal-close]", HTMLElement).click()
      expect(el.open).toBe(false)
      expect(dialog(el).open).toBe(false)
    })
  })
})
