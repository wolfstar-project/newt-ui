// @vitest-environment jsdom
import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { runInThisContext } from "node:vm"

import { beforeEach, describe, expect, it } from "vitest"

const markup = readFileSync(
  resolve("registry/html/components/modal.html"),
  "utf8"
)
const behavior = readFileSync(
  resolve("registry/html/components/modal.js"),
  "utf8"
)

function button(name: string) {
  const found = [...document.querySelectorAll("button")].find(
    (el) => el.textContent?.trim() === name
  )
  if (!found) throw new Error(`Missing button: ${name}`)
  return found
}

function press(key: string, shiftKey = false) {
  const event = new KeyboardEvent("keydown", {
    key,
    shiftKey,
    bubbles: true,
    cancelable: true,
  })
  ;(document.activeElement ?? document.body).dispatchEvent(event)
  return event
}

let opener: HTMLButtonElement

beforeEach(() => {
  document.body.innerHTML = `<button id="opener">Open</button>${markup}`
  const found = document.querySelector<HTMLButtonElement>("#opener")
  if (!found) throw new Error("Missing opener")
  opener = found
  opener.focus()
  runInThisContext(behavior)
})

describe("modal.js", () => {
  it("moves focus to the dialog's first control when it opens", () => {
    expect(document.activeElement).toBe(button("Cancel"))
  })

  it("wraps Tab from the last control to the first", () => {
    button("Confirm").focus()
    const event = press("Tab")
    expect(event.defaultPrevented).toBe(true)
    expect(document.activeElement).toBe(button("Cancel"))
  })

  it("wraps Shift+Tab from the first control to the last", () => {
    const event = press("Tab", true)
    expect(event.defaultPrevented).toBe(true)
    expect(document.activeElement).toBe(button("Confirm"))
  })

  it("brings focus back inside when it has left the dialog", () => {
    opener.focus()
    press("Tab")
    expect(document.activeElement).toBe(button("Cancel"))
  })

  it("closes on Escape and returns focus to the element that opened it", () => {
    press("Escape")
    expect(document.querySelector("[data-newt-modal]")).toBeNull()
    expect(document.activeElement).toBe(opener)
  })

  it("leaves focus on a control inside that already holds it", () => {
    document.body.innerHTML = markup
    button("Confirm").focus()
    runInThisContext(behavior)
    expect(document.activeElement).toBe(button("Confirm"))
  })

  it("returns focus after a close control too", () => {
    button("Cancel").click()
    expect(document.querySelector("[data-newt-modal]")).toBeNull()
    expect(document.activeElement).toBe(opener)
  })
})

/*
 * jsdom reads `animation-name` from a stylesheet, so a rule stands in for the
 * real close animation. It never fires `animationend` itself; the tests do.
 */
function animateClose(selector: string) {
  const sheet = document.createElement("style")
  sheet.textContent = `${selector} { animation-name: newt-test-out }`
  document.head.append(sheet)
}

/* An animation event that names its animation, as the browser's does. */
function animationEvent(type: string, animationName = "newt-test-out") {
  const event = new Event(type, { bubbles: true })
  Object.defineProperty(event, "animationName", { value: animationName })
  return event
}

function overlay() {
  return document.querySelector<HTMLElement>("[data-newt-modal]")
}

function dialog() {
  return document.querySelector<HTMLElement>("[role='dialog']")
}

describe("modal.js close animation", () => {
  beforeEach(() => {
    document.head.innerHTML = ""
  })

  it("marks the overlay and the dialog open", () => {
    expect(overlay()?.dataset.state).toBe("open")
    expect(dialog()?.dataset.state).toBe("open")
  })

  it("keeps the overlay until its close animation ends", () => {
    animateClose("[data-newt-modal][data-state='closed']")
    press("Escape")
    expect(overlay()).not.toBeNull()
    expect(overlay()?.dataset.state).toBe("closed")
    expect(dialog()?.dataset.state).toBe("closed")
    expect(document.activeElement).toBe(opener)
    overlay()?.dispatchEvent(animationEvent("animationend"))
    expect(overlay()).toBeNull()
  })

  it("waits for the dialog's animation and the overlay's", () => {
    animateClose("[data-state='closed']")
    press("Escape")
    const shown = overlay()
    dialog()?.dispatchEvent(animationEvent("animationend"))
    expect(shown?.isConnected).toBe(true)
    shown?.dispatchEvent(animationEvent("animationend"))
    expect(shown?.isConnected).toBe(false)
  })

  it("removes the overlay when an animation is cancelled", () => {
    animateClose("[data-newt-modal][data-state='closed']")
    press("Escape")
    overlay()?.dispatchEvent(animationEvent("animationcancel"))
    expect(overlay()).toBeNull()
  })

  it("lets go of the keyboard while it closes", () => {
    animateClose("[data-newt-modal][data-state='closed']")
    press("Escape")
    const tab = press("Tab")
    expect(tab.defaultPrevented).toBe(false)
    expect(document.activeElement).toBe(opener)
  })

  it("closes once when asked twice during the animation", () => {
    animateClose("[data-newt-modal][data-state='closed']")
    button("Cancel").click()
    const other = document.createElement("button")
    document.body.append(other)
    other.focus()
    button("Cancel").click()
    expect(document.activeElement).toBe(other)
  })

  it("waits for the exit animation when a close cancels the enter one", () => {
    animateClose("[data-state='closed']")
    press("Escape")
    const shown = overlay()
    shown?.dispatchEvent(
      animationEvent("animationcancel", "newt-modal-overlay-in")
    )
    dialog()?.dispatchEvent(animationEvent("animationcancel", "newt-modal-in"))
    expect(shown?.isConnected).toBe(true)
    dialog()?.dispatchEvent(animationEvent("animationend"))
    shown?.dispatchEvent(animationEvent("animationend"))
    expect(shown?.isConnected).toBe(false)
  })

  it("takes the closing dialog out of the tab order", () => {
    animateClose("[data-newt-modal][data-state='closed']")
    press("Escape")
    expect(overlay()?.hasAttribute("inert")).toBe(true)
  })

  it("makes a closed overlay usable again when it opens once more", () => {
    animateClose("[data-newt-modal][data-state='closed']")
    press("Escape")
    const shown = overlay()
    if (!shown) throw new Error("Missing overlay")
    shown.remove()
    document.body.append(shown)
    opener.focus()
    runInThisContext(behavior)
    expect(shown.dataset.state).toBe("open")
    expect(shown.hasAttribute("inert")).toBe(false)
    expect(document.activeElement).toBe(button("Cancel"))
  })
})
