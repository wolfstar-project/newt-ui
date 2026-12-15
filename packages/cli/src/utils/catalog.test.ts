import { execFileSync } from "node:child_process"
import path from "node:path"

import { describe, expect, it } from "vitest"

import { CATALOG } from "./catalog.js"

const root = path.resolve(import.meta.dirname, "../../../..")

describe("the catalog", () => {
  it("is up to date with the elements manifest", () => {
    expect(() =>
      execFileSync("node", ["scripts/gen-catalog.mjs", "--check"], {
        cwd: root,
        stdio: "pipe",
      })
    ).not.toThrow()
  })

  it("gives every entry point a tag", () => {
    expect(
      CATALOG.filter((item) => item.elements.length === 0).map(
        (item) => item.name
      )
    ).toEqual([])
  })
})
