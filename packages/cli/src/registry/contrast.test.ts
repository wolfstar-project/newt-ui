import { describe, expect, it } from "vitest"

import { composite, contrastRatio } from "./contrast"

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

describe("composite", () => {
  it("returns an opaque top colour unchanged", () => {
    expect(composite("#123456", "#ffffff")).toBe("#123456")
  })

  it("blends a translucent colour over its background", () => {
    expect(composite("rgba(0, 0, 0, 0.5)", "#ffffff")).toBe("#808080")
    expect(composite("rgba(255, 255, 255, 0.25)", "#000")).toBe("#404040")
  })

  it("rejects a colour it cannot read", () => {
    expect(() => composite("red", "#fff")).toThrow()
    expect(() =>
      composite("rgba(0, 0, 0, 0.5)", "rgba(0, 0, 0, 0.5)")
    ).toThrow()
  })
})
