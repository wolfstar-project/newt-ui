import { beforeEach, describe, expect, it, vi } from "vitest"

import { part } from "./base"
import "./index"
import { render, settled } from "./test-utils"
import { relativeTime } from "./timestamp"

const mount = async (html: string) => {
  await render(html)
  const host = document.body.firstElementChild
  if (!(host instanceof HTMLElement)) throw new Error("no element mounted")
  return host
}
const node = (host: Element, selector: string) =>
  part(host.shadowRoot!, selector, HTMLElement)
const classes = (host: Element, selector: string) =>
  [...node(host, selector).classList].join(" ")

describe("static elements", () => {
  beforeEach(() => {
    document.body.innerHTML = ""
  })

  it("wrap the registry markup around a slot", async () => {
    const host = await mount(`<newt-badge>Online</newt-badge>`)
    expect(classes(host, "span")).toBe("newt-badge")
    expect(host.shadowRoot!.querySelector("slot")).not.toBeNull()
    expect(host.textContent).toBe("Online")
  })

  it("map enum and flag attributes to the registry modifiers", async () => {
    const host = await mount(`<newt-badge tone="success" dot></newt-badge>`)
    expect(classes(host, "span")).toBe(
      "newt-badge newt-badge--success newt-badge--dot"
    )
    host.setAttribute("tone", "nope")
    host.removeAttribute("dot")
    await settled()
    expect(classes(host, "span")).toBe("newt-badge")
  })

  it("render the divider as a separator with its own modifiers", async () => {
    const host = await mount(`<newt-divider size="lg" no-line></newt-divider>`)
    expect(node(host, ".newt-divider").getAttribute("role")).toBe("separator")
    expect(classes(host, ".newt-divider")).toBe(
      "newt-divider newt-divider--lg newt-divider--no-line"
    )
  })

  it("clamp progress and leave it indeterminate without a value", async () => {
    const host = await mount(`<newt-progress value="140"></newt-progress>`)
    const bar = node(host, ".newt-progress")
    expect(bar.getAttribute("aria-valuenow")).toBe("100")
    host.removeAttribute("value")
    await settled()
    expect(bar.hasAttribute("aria-valuenow")).toBe(false)
  })

  it("hide an empty slot wrapper and show a filled one", async () => {
    const empty = await mount(`<newt-card></newt-card>`)
    expect(node(empty, ".newt-card__title").hidden).toBe(true)
    const filled = await mount(`<newt-card><b slot="title">T</b></newt-card>`)
    expect(node(filled, ".newt-card__title").hidden).toBe(false)
  })

  it("toggle a reaction and its count unless cancelled", async () => {
    const host = await mount(
      `<newt-reaction emoji="x" count="2"></newt-reaction>`
    )
    node(host, "button").click()
    await settled()
    expect(node(host, ".newt-reaction__count").textContent).toBe("3")
    expect(host.hasAttribute("pressed")).toBe(true)
    host.addEventListener("toggle", (event) => event.preventDefault())
    node(host, "button").click()
    await settled()
    expect(host.hasAttribute("pressed")).toBe(true)
  })

  it("keep only one item of an exclusive accordion open", async () => {
    const host = await mount(
      `<newt-accordion exclusive><newt-accordion-item heading="a" open></newt-accordion-item><newt-accordion-item heading="b"></newt-accordion-item></newt-accordion>`
    )
    const [first, second] = host.children
    const details = part(second!.shadowRoot!, "details", HTMLDetailsElement)
    details.open = true
    details.dispatchEvent(new Event("toggle"))
    // The host's `toggle` event is what the accordion listens to.
    await settled()
    expect(second!.hasAttribute("open")).toBe(true)
    expect(first!.hasAttribute("open")).toBe(false)
  })

  it("number the steps and pass the orientation down", async () => {
    const host = await mount(
      `<newt-stepper vertical><newt-step heading="a"></newt-step><newt-step heading="b" state="current"></newt-step></newt-stepper>`
    )
    const second = host.children[1]!
    expect(second.hasAttribute("vertical")).toBe(true)
    expect(node(second, ".newt-stepper__marker").textContent?.trim()).toBe("2")
    expect(
      node(second, ".newt-stepper__step").getAttribute("aria-current")
    ).toBe("step")
  })

  it("announce a danger alert at once", async () => {
    const host = await mount(`<newt-alert tone="danger"></newt-alert>`)
    expect(node(host, ".newt-alert").getAttribute("role")).toBe("alert")
  })

  it("let a dismissible banner be kept by cancelling `dismiss`", async () => {
    const host = await mount(
      `<newt-stage-banner dismissible>Hi</newt-stage-banner>`
    )
    const onDismiss = vi.fn((event: Event) => event.preventDefault())
    host.addEventListener("dismiss", onDismiss, { once: true })
    node(host, ".newt-stage-banner__close").click()
    expect(host.hidden).toBe(false)
    node(host, ".newt-stage-banner__close").click()
    expect(host.hidden).toBe(true)
  })

  it("put the table stylesheet in the tree, once, with no shadow root", async () => {
    const host = await mount(
      `<newt-table><table class="newt-table"></table></newt-table>`
    )
    expect(host.shadowRoot).toBeNull()
    const sheets = [...document.head.querySelectorAll("style")].filter((s) =>
      s.textContent?.includes(".newt-table__sort")
    )
    expect(sheets).toHaveLength(1)
  })

  it("word a time relative to now", () => {
    const now = new Date("2026-01-10T00:00:00Z")
    expect(relativeTime(new Date("2026-01-12T00:00:00Z"), now, "en")).toBe(
      "in 2 days"
    )
    expect(relativeTime(new Date("2026-01-09T23:00:00Z"), now, "en")).toBe(
      "1 hour ago"
    )
  })

  it("define every element the index imports", () => {
    for (const tag of ["newt-member", "newt-command-card", "newt-poll-answer"])
      expect(customElements.get(tag)).toBeDefined()
  })
})
