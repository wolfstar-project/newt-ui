// @vitest-environment jsdom
import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { runInThisContext } from "node:vm"

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

const markup = readFileSync(
  resolve("registry/html/components/tabs.html"),
  "utf8"
)
const behavior = readFileSync(
  resolve("registry/html/components/tabs.js"),
  "utf8"
)

const lists = () => [...document.querySelectorAll<HTMLElement>(".newt-tabs")]
const tabsOf = (list: HTMLElement) => [
  ...list.querySelectorAll<HTMLButtonElement>(".newt-tab"),
]
const panel = (id: string) => {
  const found = document.getElementById(id)
  if (!found) throw new Error(`Missing #${id}`)
  return found
}

/** Which tab of the list is open, by its text. */
const openTab = (list: HTMLElement) =>
  tabsOf(list)
    .filter((tab) => tab.getAttribute("aria-selected") === "true")
    .map((tab) => tab.textContent?.trim())

const press = (target: HTMLElement, key: string) => {
  const event = new KeyboardEvent("keydown", {
    key,
    bubbles: true,
    cancelable: true,
  })
  target.dispatchEvent(event)
  return event
}

/** jsdom lays nothing out and has no scrollIntoView; record the calls. */
const scrolled = vi.fn()

/** jsdom cannot tell keyboard focus from a press; state it per tab. */
const focusVisible = (tab: HTMLElement, visible: boolean) => {
  const matches = tab.matches.bind(tab)
  Object.defineProperty(tab, "matches", {
    configurable: true,
    value: (selector: string) =>
      selector === ":focus-visible" ? visible : matches(selector),
  })
}

beforeEach(() => {
  Element.prototype.scrollIntoView = function (options) {
    scrolled(this, options)
  }
  document.body.innerHTML = markup
  runInThisContext(behavior)
})

afterEach(() => {
  scrolled.mockReset()
})

describe("tabs.js", () => {
  it("opens a pressed tab and shows only its panel", () => {
    const [line] = lists()
    tabsOf(line!)[1]!.click()
    expect(openTab(line!)).toEqual(["Roles"])
    expect(tabsOf(line!).map((tab) => tab.tabIndex)).toEqual([-1, 0, -1])
    expect(panel("newt-tab-panel-roles").hidden).toBe(false)
    expect(panel("newt-tab-panel-overview").hidden).toBe(true)
  })

  it("ignores a press on a disabled tab", () => {
    const [line] = lists()
    const insights = tabsOf(line!)[2]!
    insights.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    expect(openTab(line!)).toEqual(["Overview"])
    expect(panel("newt-tab-panel-insights").hidden).toBe(true)
  })

  it("moves with the arrow keys, skips disabled tabs, and wraps", () => {
    const [line] = lists()
    const [overview, roles] = tabsOf(line!)
    const event = press(overview!, "ArrowRight")
    expect(event.defaultPrevented).toBe(true)
    expect(document.activeElement).toBe(roles)
    expect(openTab(line!)).toEqual(["Roles"])
    press(roles!, "ArrowRight")
    expect(openTab(line!)).toEqual(["Overview"])
    press(overview!, "ArrowLeft")
    expect(openTab(line!)).toEqual(["Roles"])
  })

  it("goes to the ends with Home and End", () => {
    const pill = lists()[1]!
    const [online, , pending] = tabsOf(pill)
    press(online!, "End")
    expect(document.activeElement).toBe(pending)
    expect(openTab(pill)).toEqual(["Pending"])
    press(pending!, "Home")
    expect(openTab(pill)).toEqual(["Online"])
  })

  it("reverses the arrow keys in a right-to-left list", () => {
    const pill = lists()[1]!
    pill.style.direction = "rtl"
    const [online, all] = tabsOf(pill)
    press(online!, "ArrowLeft")
    expect(document.activeElement).toBe(all)
    expect(openTab(pill)).toEqual(["All"])
  })

  it("scrolls a tab that takes keyboard focus just far enough to show it", () => {
    const [line] = lists()
    const [overview, roles] = tabsOf(line!)
    focusVisible(roles!, true)
    press(overview!, "ArrowRight")
    expect(scrolled).toHaveBeenCalledWith(roles, {
      block: "nearest",
      inline: "nearest",
    })
  })

  it("does not scroll for focus that is not shown, such as a press", () => {
    const [line] = lists()
    const roles = tabsOf(line!)[1]!
    focusVisible(roles, false)
    roles.focus()
    expect(scrolled).not.toHaveBeenCalled()
  })

  it("leaves other keys alone", () => {
    const [line] = lists()
    const event = press(tabsOf(line!)[0]!, "a")
    expect(event.defaultPrevented).toBe(false)
    expect(openTab(line!)).toEqual(["Overview"])
  })
})
