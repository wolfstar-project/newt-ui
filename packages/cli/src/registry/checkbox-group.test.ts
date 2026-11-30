// @vitest-environment jsdom
import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { runInThisContext } from "node:vm"

import { beforeEach, describe, expect, it } from "vitest"

const markup = readFileSync(
  resolve("registry/html/components/checkbox-group.html"),
  "utf8"
)
const behavior = readFileSync(
  resolve("registry/html/components/checkbox-group.js"),
  "utf8"
)

function all() {
  const found = document.querySelector<HTMLInputElement>(
    "[data-newt-checkgroup-all]"
  )
  if (!found) throw new Error("Missing select-all row")
  return found
}

function form() {
  const found = document.querySelector("form")
  if (!found) throw new Error("Missing form")
  return found
}

function tick(input: HTMLInputElement) {
  input.click()
}

beforeEach(() => {
  document.body.innerHTML = `<form>${markup}</form>`
  runInThisContext(behavior)
})

describe("checkbox-group.js", () => {
  it("shows a mixed state when only some rows start ticked", () => {
    expect(all().checked).toBe(false)
    expect(all().indeterminate).toBe(true)
  })

  it("ticks every row from the select-all row", () => {
    tick(all())
    expect(all().checked).toBe(true)
    expect(all().indeterminate).toBe(false)
  })

  it("follows a form reset back to the mixed state", async () => {
    tick(all())
    form().reset()
    await new Promise((done) => setTimeout(done, 0))
    expect(all().checked).toBe(false)
    expect(all().indeterminate).toBe(true)
  })
})
