import { describe, expect, it } from "vitest"

import {
  assignedTokens,
  isMotionGuarded,
  tokenReferences,
} from "./token-references"

describe("tokenReferences", () => {
  it("reads each token and its fallback", () => {
    expect(
      tokenReferences(
        "height: var(--newt-control-md, 40px); color: var(--newt-text-primary);"
      )
    ).toEqual([
      { name: "newt-control-md", fallback: "40px" },
      { name: "newt-text-primary", fallback: undefined },
    ])
  })

  it("keeps a nested var() fallback whole", () => {
    expect(
      tokenReferences(
        "border: 1px solid var(--newt-border-subtle, var(--newt-border));"
      )
    ).toEqual([
      { name: "newt-border-subtle", fallback: "var(--newt-border)" },
      { name: "newt-border", fallback: undefined },
    ])
  })

  it("reads a Tailwind arbitrary value", () => {
    expect(
      tokenReferences('className="h-[var(--newt-control-sm,32px)]"')
    ).toEqual([{ name: "newt-control-sm", fallback: "32px" }])
  })
})

describe("assignedTokens", () => {
  it("collects declarations, arbitrary properties and style keys", () => {
    expect(
      assignedTokens(
        '.a { --newt-local: 1px; } <div class="[--newt-gap:4px]" :style="{ \'--newt-size\': size }" />'
      )
    ).toEqual(new Set(["newt-local", "newt-gap", "newt-size"]))
  })

  it("ignores a read", () => {
    expect(assignedTokens("color: var(--newt-text-primary);")).toEqual(
      new Set()
    )
  })
})

describe("isMotionGuarded", () => {
  it("passes a stylesheet with no animation", () => {
    expect(isMotionGuarded(".a { transition: color 1s; }")).toBe(true)
  })

  it("fails an animation with no reduced-motion rule", () => {
    expect(
      isMotionGuarded("@keyframes spin {} .a { animation: spin 1s; }")
    ).toBe(false)
  })

  it("fails when reduced motion is named only in a comment", () => {
    expect(
      isMotionGuarded(
        ".a { animation: spin 1s; } /* TODO: prefers-reduced-motion */"
      )
    ).toBe(false)
  })

  it("passes an animation that runs only under no-preference", () => {
    expect(
      isMotionGuarded(
        "@media (prefers-reduced-motion: no-preference) { .a { animation: spin 1s; } }"
      )
    ).toBe(true)
  })

  it("fails when the reduce rule stops a different element", () => {
    expect(
      isMotionGuarded(
        ".a { animation: spin 1s; } @media (prefers-reduced-motion: reduce) { .b { animation: none; } }"
      )
    ).toBe(false)
  })

  it("fails when the reduce rule names the element but not its animation", () => {
    expect(
      isMotionGuarded(
        ".a { animation: spin 1s; } @media (prefers-reduced-motion: reduce) { .a { color: red; } }"
      )
    ).toBe(false)
  })

  it("passes when every animated selector is stopped under reduce", () => {
    expect(
      isMotionGuarded(
        ".a, .c::after { animation: spin 1s; } .d { animation-name: spin; } @media (prefers-reduced-motion: reduce) { .a { animation: none; } .c::after, .d { animation: none; } }"
      )
    ).toBe(true)
  })

  it("passes a reduce rule that stops every element", () => {
    expect(
      isMotionGuarded(
        ".a { animation: spin 1s; } @media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation: none !important; } }"
      )
    ).toBe(true)
  })

  it("reads an animation inside @supports", () => {
    expect(
      isMotionGuarded("@supports (scale: 1) { .a { animation: spin 1s; } }")
    ).toBe(false)
  })

  it("ignores a rule that turns animation off", () => {
    expect(isMotionGuarded(".a { animation: none; }")).toBe(true)
  })

  it("fails a negated reduce query", () => {
    expect(
      isMotionGuarded(
        ".a { animation: spin 1s; } @media not (prefers-reduced-motion: reduce) { .b { color: red; } }"
      )
    ).toBe(false)
  })

  it("passes an animation with a reduced-motion rule", () => {
    expect(
      isMotionGuarded(
        ".a { animation: spin 1s; } @media (prefers-reduced-motion: reduce) { .a { animation: none; } }"
      )
    ).toBe(true)
  })
})
