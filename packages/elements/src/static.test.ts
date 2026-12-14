import { beforeEach, describe, expect, it, vi } from "vitest"

import { part } from "./base"
import "./avatar"
import "./badge"
import "./card"
import "./divider"
import "./inline-code"
import "./kbd-tag"
import "./notif-badge"
import "./progress"
import "./role-tag"
import "./skeleton"
import "./typing-indicator"

const mount = (html: string) => {
  document.body.innerHTML = html
  const host = document.body.firstElementChild
  if (!(host instanceof HTMLElement)) throw new Error("no element mounted")
  return host
}
const node = (host: HTMLElement, selector: string) =>
  part(host.shadowRoot!, selector, HTMLElement)

describe("static elements", () => {
  beforeEach(() => {
    document.body.innerHTML = ""
  })

  it("wrap the registry markup around a slot", () => {
    const host = mount(`<newt-badge>Online</newt-badge>`)
    expect(node(host, "span").className).toBe("newt-badge")
    expect(host.shadowRoot!.querySelector("slot")).not.toBeNull()
    expect(host.textContent).toBe("Online")
  })

  it("map enum and flag attributes to the registry modifiers", () => {
    const host = mount(`<newt-badge tone="success" dot></newt-badge>`)
    expect(node(host, "span").className).toBe(
      "newt-badge newt-badge--success newt-badge--dot"
    )
    host.setAttribute("tone", "nope")
    host.removeAttribute("dot")
    expect(node(host, "span").className).toBe("newt-badge")
  })

  it("keep modifiers in step with later attribute changes", () => {
    const host = mount(`<newt-avatar>N</newt-avatar>`)
    expect(node(host, "div").className).toBe("newt-avatar")
    host.setAttribute("size", "lg")
    expect(node(host, "div").className).toBe("newt-avatar newt-avatar--lg")
  })

  it("render the divider as a separator with its own modifiers", () => {
    const host = mount(`<newt-divider size="lg" no-line></newt-divider>`)
    const divider = node(host, ".newt-divider")
    expect(divider.getAttribute("role")).toBe("separator")
    expect(divider.className).toBe(
      "newt-divider newt-divider--lg newt-divider--no-line"
    )
  })

  it("render role-tag, inline code, skeleton and typing indicator", () => {
    expect(
      node(mount(`<newt-role-tag>Mod</newt-role-tag>`), ".newt-role-tag__dot")
    ).toBeTruthy()
    expect(
      node(mount(`<newt-inline-code>a</newt-inline-code>`), "code").className
    ).toBe("newt-inline-code")
    expect(
      node(mount(`<newt-skeleton variant="avatar"></newt-skeleton>`), "div")
        .className
    ).toBe("newt-skeleton newt-skeleton--avatar")
    const typing = mount(`<newt-typing>someone is typing...</newt-typing>`)
    expect(node(typing, ".newt-typing").getAttribute("role")).toBe("status")
    expect(
      typing.shadowRoot!.querySelectorAll(".newt-typing__dots span")
    ).toHaveLength(3)
  })

  it("take the notification kind", () => {
    const host = mount(`<newt-notif-badge kind="unread"></newt-notif-badge>`)
    expect(node(host, "div").className).toBe(
      "newt-notif-badge newt-notif-badge--unread"
    )
  })

  describe("progress", () => {
    it("exposes value, label and tone", () => {
      const host = mount(
        `<newt-progress value="40" tone="danger" label="Upload"></newt-progress>`
      )
      const bar = node(host, ".newt-progress")
      const fill = node(host, ".newt-progress__fill")
      expect(bar.getAttribute("role")).toBe("progressbar")
      expect(bar.getAttribute("aria-valuenow")).toBe("40")
      expect(bar.getAttribute("aria-label")).toBe("Upload")
      expect(fill.style.width).toBe("40%")
      expect(fill.className).toBe(
        "newt-progress__fill newt-progress__fill--danger"
      )
    })

    it("clamps the value and drops a stale label", () => {
      const host = mount(
        `<newt-progress value="250" label="x"></newt-progress>`
      )
      expect(node(host, ".newt-progress__fill").style.width).toBe("100%")
      host.setAttribute("value", "nope")
      host.removeAttribute("label")
      // No usable value: an empty, indeterminate bar.
      expect(node(host, ".newt-progress__fill").style.width).toBe("0%")
      expect(node(host, ".newt-progress").hasAttribute("aria-valuenow")).toBe(
        false
      )
      expect(node(host, ".newt-progress").hasAttribute("aria-label")).toBe(
        false
      )
    })
  })

  describe("card", () => {
    it("hides a title and description that have no content", () => {
      const host = mount(`<newt-card>Body</newt-card>`)
      expect(node(host, ".newt-card__title").hidden).toBe(true)
      expect(node(host, ".newt-card__description").hidden).toBe(true)
    })

    it("shows the parts that are filled", () => {
      const host = mount(
        `<newt-card><span slot="title">Title</span><span slot="description">Text</span></newt-card>`
      )
      expect(node(host, ".newt-card__title").hidden).toBe(false)
      expect(node(host, ".newt-card__description").hidden).toBe(false)
    })

    it("follows slot content added after it was mounted", async () => {
      const host = mount(`<newt-card>Body</newt-card>`)
      const title = document.createElement("span")
      title.slot = "title"
      title.textContent = "Late"
      host.append(title)
      await Promise.resolve()
      expect(node(host, ".newt-card__title").hidden).toBe(false)
      title.remove()
      await Promise.resolve()
      expect(node(host, ".newt-card__title").hidden).toBe(true)
    })
  })

  describe("lifecycle", () => {
    it("applies attributes that were set before the element connected", () => {
      const host = document.createElement("newt-badge")
      host.setAttribute("tone", "danger")
      host.toggleAttribute("dot", true)
      document.body.append(host)
      expect(node(host, "span").className).toBe(
        "newt-badge newt-badge--danger newt-badge--dot"
      )
    })

    it("adopts a server-rendered shadow root in place", () => {
      document.body.innerHTML = `<newt-badge tone="brand"><template shadowrootmode="open"><span class="newt-badge"><slot></slot></span></template>Hi</newt-badge>`
      const host = document.body.firstElementChild
      if (!(host instanceof HTMLElement)) throw new Error("no element")
      expect(host.shadowRoot!.querySelectorAll(".newt-badge")).toHaveLength(1)
      expect(node(host, ".newt-badge").className).toBe(
        "newt-badge newt-badge--brand"
      )
    })

    it("adopts two sheets: the host rule and the component's", () => {
      const host = mount(`<newt-kbd>K</newt-kbd>`)
      expect(host.shadowRoot!.adoptedStyleSheets).toHaveLength(2)
    })

    it("falls back to <style> without constructable stylesheets and still renders", () => {
      vi.stubGlobal("CSSStyleSheet", { prototype: {} })
      try {
        const host = mount(`<newt-inline-code>x</newt-inline-code>`)
        expect(host.shadowRoot!.querySelectorAll("style")).toHaveLength(2)
        expect(node(host, "code").className).toBe("newt-inline-code")
      } finally {
        vi.unstubAllGlobals()
      }
    })
  })
})
