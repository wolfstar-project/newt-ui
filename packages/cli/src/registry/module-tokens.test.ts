import { readFileSync } from "node:fs"
import { resolve } from "node:path"

import { describe, expect, it } from "vitest"

import { parseTokensCss } from "../utils/tokens"

const root = resolve(import.meta.dirname, "../../../..")
const read = (path: string) => readFileSync(resolve(root, path), "utf8")

/*
 * `@newtui/nuxt` injects its own copy of the tokens. A component copied by
 * `newtui add` reads every token of `tokens.css`, so a module-only project
 * that misses one renders that part unstyled, with nothing to say why.
 */
const reference = parseTokensCss(
  read("packages/cli/registry/html/tokens.css")
).dark
const shipped = parseTokensCss(
  read("packages/module/src/runtime/tokens.css")
).dark

describe("the Nuxt module tokens", () => {
  it("declares every token of tokens.css", () => {
    expect(Object.keys(reference).filter((name) => !(name in shipped))).toEqual(
      []
    )
  })

  it("gives each token the value tokens.css gives it", () => {
    const differing = Object.entries(reference)
      .filter(([name, value]) => name in shipped && shipped[name] !== value)
      .map(([name]) => name)
    expect(differing).toEqual([])
  })
})
