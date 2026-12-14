import { readFileSync } from "node:fs"
import { resolve } from "node:path"

import { afterAll, beforeAll, describe, expect, it } from "vitest"

import { buildManifest } from "./manifest"
import type { ElementClass, Manifest } from "./manifest"
import { reactTypes, svelteTypes, vueTypes } from "./types"

/**
 * The generated files are snapshots of this test: `vitest run` fails when one
 * is stale, `pnpm --filter @newtui/elements gen` rewrites them. That is the
 * CI check that the types never drift from the elements.
 */
const OUT = {
  manifest: "../../custom-elements.json",
  react: "../../../react-types/index.d.ts",
  vue: "../../../vue-types/index.d.ts",
  svelte: "../../../svelte-types/index.d.ts",
}

const manifestOfPackage = JSON.parse(
  readFileSync(resolve(import.meta.dirname, "../../package.json"), "utf8")
)

/** One entry per export of the package, `.` aside. */
const ENTRIES = Object.keys(manifestOfPackage.exports)
  // `.` registers everything; the dotted ones are files, not entry points.
  .filter((name) => name !== "." && !name.slice(2).includes("."))
  .map((name) => name.slice("./".length))

const json = (value: Manifest) => `${JSON.stringify(value, null, 2)}\n`

let manifest: Manifest

const defined = new Map<CustomElementConstructor, string>()

/**
 * An entry's elements are the defined classes it exports: importing it also
 * defines whatever it depends on, which belongs to another entry.
 */
async function load() {
  const define = customElements.define.bind(customElements)
  customElements.define = (name, ctor, options) => {
    defined.set(ctor, name)
    define(name, ctor, options)
  }
  const modules: Record<string, Map<string, ElementClass>> = {}
  try {
    for (const entry of ENTRIES) {
      // oxlint-disable-next-line eslint/no-await-in-loop -- definition order matters
      const module: Record<string, ElementClass> = await import(
        `../${entry}.ts`
      )
      // An export that is not a defined element class has no tag.
      modules[entry] = new Map(
        Object.values(module).flatMap((value) => {
          const tag = defined.get(value)
          return tag ? [[tag, value] as const] : []
        })
      )
    }
  } finally {
    customElements.define = define
  }
  return buildManifest(modules)
}

beforeAll(async () => {
  manifest = await load()
})

afterAll(() => {
  document.body.replaceChildren()
})

const elements = () => manifest.modules.flatMap((module) => module.declarations)

describe("entry points", () => {
  it("export every element the package defines", () => {
    const listed = new Set(elements().map((element) => element.tagName))
    expect([...defined.values()].filter((tag) => !listed.has(tag))).toEqual([])
  })
})

describe("manifest", () => {
  it("has an element in every entry", () => {
    const empty = manifest.modules
      .filter((module) => module.declarations.length === 0)
      .map((module) => module.path)
    expect(empty).toEqual([])
  })

  it("types an attribute from the element's meta", () => {
    const button = elements().find(
      (element) => element.tagName === "newt-button"
    )
    const type = (name: string) =>
      button?.attributes.find((attribute) => attribute.name === name)?.type.text
    expect(type("loading")).toBe("boolean")
    expect(type("variant")).toBe(
      `"primary" | "secondary" | "success" | "danger" | "link"`
    )
  })

  it("reads slots and parts from the shadow tree", () => {
    const modal = elements().find((element) => element.tagName === "newt-modal")
    expect(modal?.slots.map((slot) => slot.name)).toEqual([
      "",
      "description",
      "footer",
      "title",
    ])
    expect(modal?.cssParts.map((part) => part.name)).toContain("body")
    expect(modal?.events.map((event) => event.name)).toEqual(["close"])
  })
})

describe("generated files are up to date", () => {
  it("custom-elements.json", async () => {
    await expect(json(manifest)).toMatchFileSnapshot(OUT.manifest)
  })
  it("@newtui/react-types", async () => {
    await expect(reactTypes(manifest)).toMatchFileSnapshot(OUT.react)
  })
  it("@newtui/vue-types", async () => {
    await expect(vueTypes(manifest)).toMatchFileSnapshot(OUT.vue)
  })
  it("@newtui/svelte-types", async () => {
    await expect(svelteTypes(manifest)).toMatchFileSnapshot(OUT.svelte)
  })
})
