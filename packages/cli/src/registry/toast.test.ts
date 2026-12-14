// @vitest-environment jsdom
import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { runInThisContext } from "node:vm"

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

interface ToastOptions {
  title: string
  description?: string
  variant?: string
  duration?: number
}

interface ShowRequest {
  options: ToastOptions
  toast: HTMLElement | null
}

/*
 * `toast.js` is an ES module with one export. The test runs its source as a
 * script that answers a `newt-test-show` event: it calls `showToast` with the
 * options in the event and writes the toast back into it. So each test calls
 * the same `showToast` a page imports.
 */
const source = readFileSync(
  resolve("registry/html/components/toast.js"),
  "utf8"
)
runInThisContext(
  `(() => { ${source.replace("export function showToast", "function showToast")}; document.addEventListener("newt-test-show", (event) => { event.detail.toast = showToast(event.detail.options) }) })()`
)

function showToast(options: ToastOptions): HTMLElement {
  const request: ShowRequest = { options, toast: null }
  document.dispatchEvent(new CustomEvent("newt-test-show", { detail: request }))
  if (request.toast === null) throw new Error("showToast returned nothing")
  return request.toast
}

/*
 * jsdom reads `animation-name` from a stylesheet, so a rule stands in for the
 * real exit animation. It never fires `animationend` itself; the tests do.
 */
function animateExit() {
  const sheet = document.createElement("style")
  sheet.textContent = `.newt-toast[data-state='closed'] { animation-name: newt-toast-out }`
  document.head.append(sheet)
}

function animationEvent(type: string, animationName: string) {
  const event = new Event(type, { bubbles: true })
  Object.defineProperty(event, "animationName", { value: animationName })
  return event
}

function closeButton(toast: HTMLElement) {
  const found = toast.querySelector<HTMLButtonElement>(".newt-toast__close")
  if (!found) throw new Error("Missing close button")
  return found
}

/* The role sits on the content, so the close control's name is not read. */
function liveRegion(toast: HTMLElement) {
  const found = toast.querySelector<HTMLElement>("[role]")
  if (!found) throw new Error("Missing live region")
  return found
}

beforeEach(() => {
  vi.useFakeTimers()
  document.head.innerHTML = ""
  document.body.innerHTML = ""
})

afterEach(() => {
  vi.useRealTimers()
})

describe("toast.js showToast", () => {
  it("leaves an in-flow viewport on the page alone", () => {
    document.body.innerHTML = `<section class="newt-toast-viewport newt-toast-viewport--inline"></section>`
    const toast = showToast({ title: "Saved" })
    expect(
      toast.parentElement?.classList.contains("newt-toast-viewport--inline")
    ).toBe(false)
    expect(document.querySelectorAll(".newt-toast-viewport")).toHaveLength(2)
  })

  it("puts every toast in one labelled viewport", () => {
    const first = showToast({ title: "One" })
    const second = showToast({ title: "Two" })
    const viewports = document.querySelectorAll(".newt-toast-viewport")
    expect(viewports).toHaveLength(1)
    expect(viewports[0]?.getAttribute("role")).toBe("region")
    expect(viewports[0]?.getAttribute("aria-label")).toBe("Notifications")
    expect([...(viewports[0]?.children ?? [])]).toEqual([first, second])
  })

  it("announces a danger toast at once and the others politely", () => {
    const danger = showToast({ title: "Failed", variant: "danger" })
    expect(liveRegion(danger).getAttribute("role")).toBe("alert")
    for (const variant of ["info", "success", "warning"]) {
      const toast = showToast({ title: variant, variant })
      expect(liveRegion(toast).getAttribute("role")).toBe("status")
      expect(liveRegion(toast).getAttribute("aria-live")).toBe("polite")
      expect(toast.classList.contains(`newt-toast--${variant}`)).toBe(true)
    }
  })

  it("keeps the close control out of the announcement", () => {
    for (const variant of ["success", "danger"]) {
      const toast = showToast({ title: "Saved", description: "Done.", variant })
      const region = liveRegion(toast)
      expect(toast.hasAttribute("role")).toBe(false)
      expect(region.classList.contains("newt-toast__content")).toBe(true)
      expect(region.textContent).toBe("SavedDone.")
      expect(region.contains(closeButton(toast))).toBe(false)
    }
  })

  it("defaults to the success variant", () => {
    const toast = showToast({ title: "Saved" })
    expect(toast.classList.contains("newt-toast--success")).toBe(true)
  })

  it("writes the title and description as text", () => {
    const toast = showToast({
      title: "<img src=x>",
      description: "<b>bold</b>",
    })
    expect(toast.querySelector("img, b")).toBeNull()
    expect(toast.querySelector(".newt-toast__title")?.textContent).toBe(
      "<img src=x>"
    )
    expect(toast.querySelector(".newt-toast__desc")?.textContent).toBe(
      "<b>bold</b>"
    )
  })

  it("leaves the description out when there is none", () => {
    const toast = showToast({ title: "Copied" })
    expect(toast.querySelector(".newt-toast__desc")).toBeNull()
  })

  it("hides the icon from assistive technology", () => {
    const toast = showToast({ title: "Saved" })
    const icon = toast.querySelector(".newt-toast__icon")
    expect(icon?.getAttribute("aria-hidden")).toBe("true")
    expect(icon?.querySelector("svg")).not.toBeNull()
  })

  it("names the close control", () => {
    const toast = showToast({ title: "Saved" })
    expect(closeButton(toast).getAttribute("aria-label")).toBe("Dismiss")
  })

  it("starts open and dismisses itself after five seconds", () => {
    const toast = showToast({ title: "Saved" })
    expect(toast.dataset.state).toBe("open")
    vi.advanceTimersByTime(4999)
    expect(toast.isConnected).toBe(true)
    vi.advanceTimersByTime(1)
    expect(toast.isConnected).toBe(false)
  })

  it("stays open with a duration it cannot time", () => {
    const toasts = [Infinity, 2 ** 31, Number.NaN, -5].map((duration) =>
      showToast({ title: String(duration), duration })
    )
    vi.advanceTimersByTime(60_000)
    expect(toasts.map((toast) => toast.isConnected)).toEqual([
      true,
      true,
      true,
      true,
    ])
  })

  it("takes its own duration, and 0 keeps it", () => {
    const short = showToast({ title: "Short", duration: 1000 })
    const kept = showToast({ title: "Kept", duration: 0 })
    vi.advanceTimersByTime(1000)
    expect(short.isConnected).toBe(false)
    vi.advanceTimersByTime(60_000)
    expect(kept.isConnected).toBe(true)
  })

  it("closes on its close control", () => {
    const toast = showToast({ title: "Saved", duration: 0 })
    closeButton(toast).click()
    expect(toast.isConnected).toBe(false)
  })

  it("closes on Escape while focus is inside it", () => {
    const toast = showToast({ title: "Saved", duration: 0 })
    closeButton(toast).focus()
    closeButton(toast).dispatchEvent(
      new KeyboardEvent("keydown", { key: "Escape", bubbles: true })
    )
    expect(toast.isConnected).toBe(false)
  })

  it("pauses its timer while the pointer is over it", () => {
    const toast = showToast({ title: "Saved", duration: 1000 })
    vi.advanceTimersByTime(600)
    toast.dispatchEvent(new Event("pointerenter"))
    vi.advanceTimersByTime(5000)
    expect(toast.isConnected).toBe(true)
    toast.dispatchEvent(new Event("pointerleave"))
    vi.advanceTimersByTime(399)
    expect(toast.isConnected).toBe(true)
    vi.advanceTimersByTime(1)
    expect(toast.isConnected).toBe(false)
  })

  it("pauses its timer while focus is inside it", () => {
    const toast = showToast({ title: "Saved", duration: 1000 })
    closeButton(toast).focus()
    vi.advanceTimersByTime(5000)
    expect(toast.isConnected).toBe(true)
    closeButton(toast).blur()
    vi.advanceTimersByTime(1000)
    expect(toast.isConnected).toBe(false)
  })
})

describe("toast.js exit animation", () => {
  it("keeps the toast until its exit animation ends", () => {
    animateExit()
    const toast = showToast({ title: "Saved", duration: 0 })
    closeButton(toast).click()
    expect(toast.isConnected).toBe(true)
    expect(toast.dataset.state).toBe("closed")
    toast.dispatchEvent(animationEvent("animationend", "newt-toast-out"))
    expect(toast.isConnected).toBe(false)
  })

  it("takes a closing toast out of the tab order", () => {
    animateExit()
    const toast = showToast({ title: "Saved", duration: 0 })
    closeButton(toast).click()
    expect(toast.hasAttribute("inert")).toBe(true)
  })

  it("ignores the enter animation it cuts short", () => {
    animateExit()
    const toast = showToast({ title: "Saved", duration: 0 })
    closeButton(toast).click()
    toast.dispatchEvent(animationEvent("animationcancel", "newt-toast-in"))
    expect(toast.isConnected).toBe(true)
    toast.dispatchEvent(animationEvent("animationcancel", "newt-toast-out"))
    expect(toast.isConnected).toBe(false)
  })

  it("closes once when asked twice", () => {
    animateExit()
    const toast = showToast({ title: "Saved", duration: 1000 })
    closeButton(toast).click()
    vi.advanceTimersByTime(1000)
    toast.dispatchEvent(animationEvent("animationend", "newt-toast-out"))
    expect(toast.isConnected).toBe(false)
    expect(document.querySelectorAll(".newt-toast")).toHaveLength(0)
  })
})

function glyph(toast: HTMLElement) {
  return toast.querySelector(".newt-toast__icon")?.innerHTML
}

const escape = () =>
  new KeyboardEvent("keydown", { key: "Escape", bubbles: true })

describe("toast.js variants and focus", () => {
  it("treats an unknown variant as the default in class, role and icon", () => {
    const fallback = showToast({ title: "Oops", variant: "error" })
    const success = showToast({ title: "Saved", variant: "success" })
    expect(fallback.classList.contains("newt-toast--success")).toBe(true)
    expect(fallback.classList.contains("newt-toast--error")).toBe(false)
    expect(liveRegion(fallback).getAttribute("role")).toBe("status")
    expect(glyph(fallback)).toBe(glyph(success))
  })

  it("moves focus to the next toast when a focused one closes", () => {
    const first = showToast({ title: "One" })
    const second = showToast({ title: "Two" })
    closeButton(first).focus()
    closeButton(first).dispatchEvent(
      new KeyboardEvent("keydown", { key: "Escape", bubbles: true })
    )
    expect(document.activeElement).toBe(closeButton(second))
  })

  it("hands focus back to where it came from when the last toast closes", () => {
    const before = document.createElement("button")
    before.textContent = "Save"
    document.body.prepend(before)
    const toast = showToast({ title: "Saved" })
    before.focus()
    closeButton(toast).focus()
    closeButton(toast).click()
    expect(document.activeElement).toBe(before)
  })

  it("hands focus back to where it came from after closing two in a row", () => {
    const before = document.createElement("button")
    before.textContent = "Save"
    document.body.prepend(before)
    const first = showToast({ title: "One" })
    const second = showToast({ title: "Two" })
    before.focus()
    closeButton(first).focus()
    closeButton(first).dispatchEvent(escape())
    expect(document.activeElement).toBe(closeButton(second))
    closeButton(second).dispatchEvent(escape())
    expect(document.activeElement).toBe(before)
  })

  it("leaves focus alone when it is outside the closing toast", () => {
    const elsewhere = document.createElement("button")
    document.body.prepend(elsewhere)
    const toast = showToast({ title: "Saved" })
    elsewhere.focus()
    vi.advanceTimersByTime(5000)
    expect(toast.isConnected).toBe(false)
    expect(document.activeElement).toBe(elsewhere)
  })
})
