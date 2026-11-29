import { describe, expect, it } from "vitest"

import { contrastRatio } from "./contrast"

describe("contrastRatio", () => {
  it("computes the WCAG ratio", () => {
    expect(contrastRatio("#ffffff", "#000000")).toBeCloseTo(21, 1)
    expect(contrastRatio("#777777", "#ffffff")).toBeCloseTo(4.48, 1)
  })

  it("reads the short hex form", () => {
    expect(contrastRatio("#fff", "#000")).toBeCloseTo(21, 1)
  })

  it("rejects a colour that is not opaque hex", () => {
    expect(() => contrastRatio("rgba(0,0,0,0.5)", "#fff")).toThrow()
  })
})
