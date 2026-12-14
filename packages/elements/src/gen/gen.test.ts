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

const ENTRIES = {
  avatar: () => import("../avatar"),
  badge: () => import("../badge"),
  button: () => import("../button"),
  card: () => import("../card"),
  divider: () => import("../divider"),
  "inline-code": () => import("../inline-code"),
  "kbd-tag": () => import("../kbd-tag"),
  modal: () => import("../modal"),
  "notif-badge": () => import("../notif-badge"),
  progress: () => import("../progress"),
  radio: () => import("../radio"),
  "role-tag": () => import("../role-tag"),
  "select-menu": () => import("../select-menu"),
  skeleton: () => import("../skeleton"),
  spoiler: () => import("../spoiler"),
  "typing-indicator": () => import("../typing-indicator"),
}

const json = (value: Manifest) => `${JSON.stringify(value, null, 2)}\n`

let manifest: Manifest

/** Imports each entry on its own, and records which tags it defined. */
async function load() {
  const modules: Record<string, Map<string, ElementClass>> = {}
  const define = customElements.define.bind(customElements)
  let current = new Map<string, ElementClass>()
  customElements.define = (name, ctor, options) => {
    current.set(name, ctor)
    define(name, ctor, options)
  }
  try {
    for (const [entry, importer] of Object.entries(ENTRIES)) {
      current = new Map()
      await importer()
      modules[entry] = current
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

describe("entry points", () => {
  it("are the package's exports", () => {
    const file = resolve(import.meta.dirname, "../../package.json")
    // SAFETY: the package's own manifest, read for its `exports` keys only.
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- file we own
    const pkg = JSON.parse(readFileSync(file, "utf8")) as {
      exports: Record<string, string>
    }
    expect(Object.keys(ENTRIES).toSorted()).toEqual(
      Object.keys(pkg.exports)
        .map((name) => name.slice("./".length))
        .toSorted()
    )
  })
})

describe("manifest", () => {
  it("has an element in every entry", () => {
    for (const module of manifest.modules) {
      expect(module.declarations, module.path).not.toHaveLength(0)
    }
  })

  it("types an attribute from the element's meta", () => {
    const button = manifest.modules
      .flatMap((module) => module.declarations)
      .find((element) => element.tagName === "newt-button")
    const type = (name: string) =>
      button?.attributes.find((attribute) => attribute.name === name)?.type.text
    expect(type("loading")).toBe("boolean")
    expect(type("variant")).toBe(
      `"primary" | "secondary" | "success" | "danger" | "link"`
    )
  })

  it("reads slots and parts from the shadow tree", () => {
    const modal = manifest.modules
      .flatMap((module) => module.declarations)
      .find((element) => element.tagName === "newt-modal")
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
