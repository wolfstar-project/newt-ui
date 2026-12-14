import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import path from "node:path"

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { encodePreset, DEFAULT_PRESET } from "../utils/preset.js"
import { add } from "./add.js"
import { apply } from "./apply.js"
import { readProjectInfo } from "./info.js"
import { init } from "./init.js"

let cwd: string
beforeEach(async () => {
  cwd = await mkdtemp(path.join(tmpdir(), "newtui-init-"))
  vi.spyOn(console, "log").mockImplementation(() => {})
})
afterEach(async () => {
  vi.restoreAllMocks()
  await rm(cwd, { recursive: true, force: true })
})

const write = (file: string, content: string) =>
  writeFile(path.join(cwd, file), content)
const read = (file: string) => readFile(path.join(cwd, file), "utf8")
const run = (extra: Partial<Parameters<typeof init>[0]> = {}) =>
  init({ cwd, yes: true, defaults: false, skipInstall: true, ...extra })

const IMPORT = '@import "@newtui/elements/tokens.css";'

describe("init", () => {
  it("imports the tokens into the existing stylesheet, once", async () => {
    await write("style.css", '@charset "utf-8";\nbody { margin: 0 }\n')
    await run()
    await run()
    const css = await read("style.css")
    expect(css).toBe(`@charset "utf-8";\n${IMPORT}\nbody { margin: 0 }\n`)
  })

  it("leaves a stylesheet with copied tokens alone", async () => {
    await write("style.css", ":root { --newt-bg-base: #000 }\n")
    await run()
    expect(await read("style.css")).toBe(":root { --newt-bg-base: #000 }\n")
  })

  it("writes a preset as overrides of the dark-first tokens", async () => {
    await write("style.css", "")
    await run({ preset: encodePreset({ ...DEFAULT_PRESET, n: "stone" }) })
    const css = await read("style.css")
    expect(css.indexOf(IMPORT)).toBe(0)
    expect(css).toContain(".newt-light,")
    expect(css).not.toContain(".dark {")
  })

  it("writes nothing when there is no stylesheet", async () => {
    await run()
    const project = await readProjectInfo(cwd)
    expect(project.tokens).toBe("missing")
    expect(project.stylesheet).toBeUndefined()
  })
})

describe("apply", () => {
  it("keeps the old layout where the tokens were copied", async () => {
    await write("style.css", ":root { --newt-bg-base: #000 }\n")
    await apply({
      cwd,
      preset: encodePreset({ ...DEFAULT_PRESET, n: "stone" }),
      dryRun: false,
    })
    expect(await read("style.css")).toContain(".dark {")
  })

  it("asks for --css when there is no stylesheet", async () => {
    await expect(
      apply({ cwd, preset: encodePreset(DEFAULT_PRESET), dryRun: false })
    ).rejects.toThrow("--css")
  })
})

describe("add", () => {
  it("rejects a name the catalog does not have", async () => {
    await expect(
      add({ components: ["buton"], cwd, all: false, skipInstall: true })
    ).rejects.toThrow('No component called "buton"')
  })

  it("accepts a block and writes no file", async () => {
    await add({
      components: ["chat-window"],
      cwd,
      all: false,
      skipInstall: true,
    })
    expect((await readProjectInfo(cwd)).copied).toEqual([])
  })
})
