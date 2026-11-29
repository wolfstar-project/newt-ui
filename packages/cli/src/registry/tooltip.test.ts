// @vitest-environment jsdom
import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { runInThisContext } from "node:vm"

import { beforeAll, beforeEach, describe, expect, it } from "vitest"

const markup = readFileSync(
  resolve("registry/html/components/tooltip.html"),
  "utf8"
)
const behavior = readFileSync(
  resolve("registry/html/components/tooltip.js"),
  "utf8"
)

function wrapper(index = 0) {
  const found = document.querySelectorAll<HTMLElement>(".newt-tooltip")[index]
  if (!found) throw new Error(`Missing tooltip ${index}`)
  return found
}

function trigger(index = 0) {
  const found = wrapper(index).querySelector("button")
  if (!found) throw new Error(`Missing trigger ${index}`)
  return found
}

function outside() {
  const found = document.querySelector<HTMLButtonElement>("#outside")
  if (!found) throw new Error("Missing outside button")
  return found
}

function press(key: string) {
  const event = new KeyboardEvent("keydown", {
    key,
    bubbles: true,
    cancelable: true,
  })
  ;(document.activeElement ?? document.body).dispatchEvent(event)
  return event
}

/* The pointer moves from `from` onto `to`, as the browser reports it. */
function movePointer(from: Element | null, to: Element | null) {
  from?.dispatchEvent(
    new MouseEvent("pointerout", { bubbles: true, relatedTarget: to })
  )
  to?.dispatchEvent(
    new MouseEvent("pointerover", { bubbles: true, relatedTarget: from })
  )
}

const dismissed = (element: HTMLElement) =>
  element.hasAttribute("data-dismissed")

/* The script listens on the document, so it runs once for the whole file. */
beforeAll(() => {
  runInThisContext(behavior)
})

beforeEach(() => {
  document.body.innerHTML = `${markup}<button id="outside">Elsewhere</button>`
  movePointer(null, document.body)
  document.body.focus()
})

describe("tooltip.js", () => {
  it("hides a tooltip that focus opened when Escape is pressed", () => {
    trigger().focus()
    press("Escape")
    expect(dismissed(wrapper())).toBe(true)
  })

  it("keeps that Escape from reaching a dialog behind the tooltip", () => {
    trigger().focus()
    let reached = false
    trigger().addEventListener("keydown", () => {
      reached = true
    })
    press("Escape")
    expect(reached).toBe(false)
  })

  it("keeps a native dialog behind it open on that Escape", () => {
    trigger().focus()
    const event = press("Escape")
    expect(event.defaultPrevented).toBe(true)
  })

  it("leaves the default of a pointer-opened Escape alone", () => {
    movePointer(document.body, trigger())
    outside().focus()
    const event = press("Escape")
    expect(event.defaultPrevented).toBe(false)
  })

  it("shows it again when focus moves away", () => {
    trigger().focus()
    press("Escape")
    outside().focus()
    expect(dismissed(wrapper())).toBe(false)
  })

  it("hides a tooltip that the pointer opened when Escape is pressed", () => {
    movePointer(document.body, trigger())
    press("Escape")
    expect(dismissed(wrapper())).toBe(true)
  })

  it("lets that Escape through, because focus is elsewhere", () => {
    movePointer(document.body, trigger())
    outside().focus()
    let reached = false
    outside().addEventListener("keydown", () => {
      reached = true
    })
    press("Escape")
    expect(reached).toBe(true)
  })

  it("shows it again when the pointer leaves the tooltip", () => {
    movePointer(document.body, trigger())
    press("Escape")
    movePointer(trigger(), outside())
    expect(dismissed(wrapper())).toBe(false)
  })

  it("stays hidden while the pointer moves inside the tooltip", () => {
    movePointer(document.body, trigger())
    press("Escape")
    const bubble = wrapper().querySelector(".newt-tooltip__bubble")
    movePointer(trigger(), bubble)
    expect(dismissed(wrapper())).toBe(true)
  })

  it("leaves the other tooltips alone", () => {
    trigger().focus()
    press("Escape")
    expect(dismissed(wrapper(1))).toBe(false)
  })

  it("does nothing, and lets Escape through, when no tooltip is open", () => {
    outside().focus()
    let reached = false
    outside().addEventListener("keydown", () => {
      reached = true
    })
    press("Escape")
    expect(reached).toBe(true)
    expect(document.querySelectorAll("[data-dismissed]")).toHaveLength(0)
  })

  it("ignores other keys", () => {
    trigger().focus()
    press("Enter")
    expect(dismissed(wrapper())).toBe(false)
  })
})
