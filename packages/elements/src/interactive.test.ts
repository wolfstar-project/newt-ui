import { afterEach, describe, expect, it, vi } from "vitest"

import { part } from "./base"
import "./index"
import { pageList } from "./pagination"
import { formValues, validities } from "./test-setup"
import { render, settled } from "./test-utils"
import { showToast } from "./toast"

afterEach(() => {
  document.body.innerHTML = ""
  vi.useRealTimers()
})

function get<K extends keyof HTMLElementTagNameMap>(tag: K) {
  const found = document.querySelector(tag)
  if (!found) throw new Error(`no ${tag}`)
  return found
}

function inner(host: Element, selector: string) {
  return part(host.shadowRoot!, selector, HTMLElement)
}

const field = (host: Element) =>
  part(host.shadowRoot!, "input", HTMLInputElement)

const press = async (target: Element, key: string) => {
  target.dispatchEvent(
    new KeyboardEvent("keydown", { key, bubbles: true, composed: true })
  )
  await settled()
}

const click = async (target: Element) => {
  target.dispatchEvent(
    new MouseEvent("click", { bubbles: true, composed: true })
  )
  await settled()
}

const type = async (input: HTMLInputElement, value: string) => {
  input.value = value
  input.dispatchEvent(new Event("input", { bubbles: true, composed: true }))
  await settled()
}

const entries = (host: Element) => {
  const data = formValues.get(host)
  return data instanceof FormData ? [...data.entries()] : data
}

describe("form controls", () => {
  it("labels a text field and submits what is typed", async () => {
    await render(
      `<newt-input name="channel" label="Channel" help="Lowercase" required></newt-input>`
    )
    const host = get("newt-input")
    const input = field(host)
    expect(inner(host, "label").getAttribute("for")).toBe(input.id)
    expect(input.getAttribute("aria-describedby")).toBe("help")
    expect(validities.get(host)).toEqual({ valueMissing: true })
    await type(input, "general")
    expect(formValues.get(host)).toBe("general")
    expect(validities.get(host)).toEqual({})
  })

  it("mirrors the options of a native select", async () => {
    await render(
      `<newt-select name="s"><option value="a">A</option><option value="b" selected>B</option></newt-select>`
    )
    const host = get("newt-select")
    expect(part(host.shadowRoot!, "select", HTMLSelectElement).value).toBe("b")
    expect(formValues.get(host)).toBe("b")
  })

  it("submits a switch only while checked, and resets it", async () => {
    await render(`<newt-switch name="dnd" label="DND"></newt-switch>`)
    const host = get("newt-switch")
    expect(formValues.get(host)).toBeNull()
    field(host).click()
    await settled()
    expect(formValues.get(host)).toBe("on")
    host.formResetCallback()
    await settled()
    expect(formValues.get(host)).toBeNull()
  })

  it("checks every box from the all box", async () => {
    await render(`<newt-checkbox-group>
      <newt-checkbox all>All</newt-checkbox>
      <newt-checkbox value="a">A</newt-checkbox>
      <newt-checkbox value="b">B</newt-checkbox>
    </newt-checkbox-group>`)
    const boxes = [...document.querySelectorAll("newt-checkbox")]
    const values = vi.fn()
    document
      .querySelector("newt-checkbox-group")!
      .addEventListener("values", values)
    field(boxes[0]!).click()
    await settled()
    expect(boxes.map((box) => box.checked)).toEqual([true, true, true])
    field(boxes[1]!).click()
    await settled()
    expect(boxes[0]!.indeterminate).toBe(true)
    expect(values).toHaveBeenCalledTimes(2)
  })

  it("keeps a number inside its bounds", async () => {
    await render(
      `<newt-number-input name="n" min="0" max="10" step="5" value="5"></newt-number-input>`
    )
    const host = get("newt-number-input")
    host.stepBy(1)
    host.stepBy(1)
    await settled()
    expect(host.value).toBe("10")
    const [, plus] = host.shadowRoot!.querySelectorAll("button")
    expect(plus?.disabled).toBe(true)
  })

  it("spreads a pasted code over the cells", async () => {
    await render(`<newt-pin-input name="code" length="4"></newt-pin-input>`)
    const host = get("newt-pin-input")
    const complete = vi.fn()
    host.addEventListener("complete", complete)
    await type(field(host), "12a34")
    expect(host.value).toBe("1234")
    expect(complete).toHaveBeenCalledTimes(1)
  })

  it("adds and removes tags, one form entry each", async () => {
    await render(`<newt-tag-input name="t" value="a"></newt-tag-input>`)
    const host = get("newt-tag-input")
    const input = field(host)
    input.value = "b"
    await press(input, "Enter")
    expect(entries(host)).toEqual([
      ["t", "a"],
      ["t", "b"],
    ])
    await press(input, "Backspace")
    expect(host.value).toBe("a")
  })

  it("toggles choices up to max in an entity select", async () => {
    await render(`<newt-entity-select name="r" max="2">
      <newt-option value="a">A</newt-option>
      <newt-option value="b">B</newt-option>
      <newt-option value="c">C</newt-option>
    </newt-entity-select>`)
    const host = get("newt-entity-select")
    await click(inner(host, "button"))
    const rows = () => [...host.shadowRoot!.querySelectorAll("li")]
    for (const index of [0, 1, 2]) await click(rows()[index]!)
    expect(host.value).toBe("a,b")
    expect(rows()[0]?.getAttribute("aria-selected")).toBe("true")
  })

  it("picks one of three permission states", async () => {
    await render(`<newt-permission name="p" label="Kick"></newt-permission>`)
    const host = get("newt-permission")
    expect(formValues.get(host)).toBe("inherit")
    await click(inner(host, ".newt-permission__state--allow"))
    expect(formValues.get(host)).toBe("allow")
  })

  it("sends a message once, and keeps it when the send is cancelled", async () => {
    await render(`<newt-composer></newt-composer>`)
    const host = get("newt-composer")
    const input = field(host)
    host.addEventListener("send", (event) => event.preventDefault(), {
      once: true,
    })
    await type(input, "hi")
    await press(input, "Enter")
    expect(host.value).toBe("hi")
    await press(input, "Enter")
    expect(host.value).toBe("")
  })

  it("walks the calendar with the arrow keys and picks a day", async () => {
    await render(
      `<newt-calendar value="2026-11-14" max="2026-11-30"></newt-calendar>`
    )
    const host = get("newt-calendar")
    const day = (iso: string) => inner(host, `[data-date="${iso}"]`)
    await press(day("2026-11-14"), "ArrowDown")
    expect(day("2026-11-21").getAttribute("tabindex")).toBe("0")
    await click(day("2026-11-21"))
    expect(host.value).toBe("2026-11-21")
  })
})

describe("navigation", () => {
  it("links tabs to panels and moves with the arrows", async () => {
    await render(`<newt-tabs label="S">
      <newt-tab value="a">A</newt-tab>
      <newt-tab value="b" disabled>B</newt-tab>
      <newt-tab value="c">C</newt-tab>
      <newt-tab-panel value="a">one</newt-tab-panel>
      <newt-tab-panel value="c">three</newt-tab-panel>
    </newt-tabs>`)
    const tabs = [...document.querySelectorAll("newt-tab")]
    const panels = [...document.querySelectorAll("newt-tab-panel")]
    expect(tabs[0]?.getAttribute("aria-controls")).toBe(panels[0]?.id)
    await press(tabs[0]!, "ArrowRight")
    expect(get("newt-tabs").value).toBe("c")
    expect(panels.map((panel) => panel.hidden)).toEqual([true, false])
  })

  it("opens a branch and selects a leaf in a tree", async () => {
    await render(`<newt-tree label="C">
      <newt-tree-item value="text">Text
        <newt-tree-item value="general">general</newt-tree-item>
      </newt-tree-item>
    </newt-tree>`)
    const [branch, leaf] = document.querySelectorAll("newt-tree-item")
    await press(branch!, "ArrowRight")
    expect(branch!.getAttribute("aria-expanded")).toBe("true")
    await press(leaf!, "Enter")
    expect(get("newt-tree").value).toBe("general")
    expect(leaf!.getAttribute("aria-selected")).toBe("true")
    expect(branch!.getAttribute("aria-label")).toBe("Text")
  })

  it("lists pages with gaps", () => {
    expect(pageList(1, 3)).toEqual([1, 2, 3])
    expect(pageList(6, 12)).toEqual([1, 0, 5, 6, 7, 0, 12])
    expect(pageList(3, 12)).toEqual([1, 2, 3, 4, 0, 12])
  })
})

describe("overlays", () => {
  it("opens a menu, moves by keyboard and selects", async () => {
    await render(`<newt-dropdown>
      <button slot="trigger">Actions</button>
      <newt-menu-item value="pin">Pin</newt-menu-item>
      <newt-menu-item value="delete">Delete</newt-menu-item>
    </newt-dropdown>`)
    const host = get("newt-dropdown")
    const trigger = host.querySelector("button")!
    const select = vi.fn()
    host.addEventListener("select", select)
    await click(trigger)
    expect(trigger.getAttribute("aria-expanded")).toBe("true")
    const items = [...host.querySelectorAll("newt-menu-item")]
    await press(items[0]!, "ArrowDown")
    await press(items[1]!, "Enter")
    expect(select.mock.calls[0]?.[0]).toMatchObject({
      detail: { value: "delete" },
    })
    expect(host.open).toBe(false)
  })

  it("closes a popover on Escape and on an outside press", async () => {
    await render(
      `<newt-popover label="P"><button slot="trigger">Open</button>body</newt-popover><p>out</p>`
    )
    const host = get("newt-popover")
    const trigger = host.querySelector("button")!
    await click(trigger)
    await press(trigger, "Escape")
    expect(host.open).toBe(false)
    await click(trigger)
    await click(document.querySelector("p")!)
    expect(host.open).toBe(false)
  })

  it("filters the command palette and selects with Enter", async () => {
    await render(`<newt-command-palette open>
      <newt-palette-group label="Channels">
        <newt-palette-item value="general">general</newt-palette-item>
        <newt-palette-item value="rules">rules</newt-palette-item>
      </newt-palette-group>
    </newt-command-palette>`)
    const host = get("newt-command-palette")
    const input = field(host)
    const select = vi.fn()
    host.addEventListener("select", select)
    await type(input, "rul")
    expect(host.shadowRoot!.querySelectorAll('[role="option"]')).toHaveLength(1)
    await press(input, "Enter")
    expect(select.mock.calls[0]?.[0]).toMatchObject({
      detail: { value: "rules" },
    })
    expect(host.open).toBe(false)
  })

  it("removes a panel on Escape unless close is cancelled", async () => {
    await render(`<newt-channel-info heading="general"></newt-channel-info>`)
    const host = get("newt-channel-info")
    host.addEventListener("close", (event) => event.preventDefault(), {
      once: true,
    })
    await press(document.body, "Escape")
    expect(host.isConnected).toBe(true)
    await press(document.body, "Escape")
    expect(host.isConnected).toBe(false)
  })

  it("times a toast out, pausing while hovered", async () => {
    vi.useFakeTimers()
    const toast = showToast({ title: "Saved", duration: 100 })
    await toast.updateComplete
    toast.dispatchEvent(new MouseEvent("pointerenter"))
    await vi.advanceTimersByTimeAsync(500)
    expect(toast.isConnected).toBe(true)
    toast.dispatchEvent(new MouseEvent("pointerleave"))
    await vi.advanceTimersByTimeAsync(500)
    expect(toast.isConnected).toBe(false)
  })
})

describe("newt-markdown", () => {
  it("renders the dialect with elements and never as HTML", async () => {
    await render(
      `<newt-markdown content="**bold** <@ada> <img src=x> ||hidden||"></newt-markdown>`
    )
    const root = get("newt-markdown").shadowRoot!
    expect(root.querySelector("strong")?.textContent).toBe("bold")
    expect(root.querySelector("newt-mention")?.textContent).toContain("@ada")
    expect(root.querySelector("newt-spoiler")).not.toBeNull()
    expect(root.querySelector("img")).toBeNull()
  })

  it("asks before following a masked link", async () => {
    await render(
      `<newt-markdown content="[here](https://example.com)"></newt-markdown>`
    )
    const host = get("newt-markdown")
    await click(inner(host, "a"))
    expect(inner(host, "newt-modal").hasAttribute("open")).toBe(true)
  })
})
