import { execFileSync } from "node:child_process"
import path from "node:path"

import { describe, expect, it } from "vitest"

import { CATALOG, importLines, requireItems } from "./catalog.js"

const root = path.resolve(import.meta.dirname, "../../../..")

describe("the catalog", () => {
  it("is up to date with the docs and the elements manifest", () => {
    expect(() =>
      execFileSync("node", ["scripts/gen-catalog.mjs", "--check"], {
        cwd: root,
        stdio: "pipe",
      })
    ).not.toThrow()
  })

  it("gives every item an entry point and a tag", () => {
    expect(
      CATALOG.filter(
        (item) => item.entries.length === 0 || item.elements.length === 0
      ).map((item) => item.name)
    ).toEqual([])
  })

  it("imports the tokens and each entry once", () => {
    expect(
      importLines(requireItems(["dropdown", "context-menu"])).filter((line) =>
        line.includes("menu-item")
      )
    ).toHaveLength(1)
  })
})
