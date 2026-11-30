import { readdirSync, readFileSync } from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

import { describe, expect, it } from "vitest"

import { parseTokensCss } from "../utils/tokens"
import { composite, contrastRatio } from "./contrast"
import {
  assignedTokens,
  isMotionGuarded,
  tokenReferences,
} from "./token-references"

/*
 * The contract between `tokens.css` and everything that reads it. The
 * component restyles build on the tokens below; a project that installed
 * `tokens.css` before they existed still has to render, so the reference
 * stylesheets read them with a fallback.
 */
const REPO = fileURLToPath(new URL("../../../..", import.meta.url))
const HTML_COMPONENTS = fileURLToPath(
  new URL("../../registry/html/components", import.meta.url)
)
const SOURCE_ROOTS = [
  "apps/www/registry/bases/newt/ui",
  "apps/www/registry/bases/newt/blocks",
  "apps/vue/registry/bases/newt/ui",
  "apps/vue/registry/bases/newt/blocks",
]
const REGISTRY_ROOTS = [
  "packages/cli/registry/html",
  "apps/www/registry/bases",
  "apps/vue/registry/bases",
]

/*
 * The visual reference project's class and attribute prefix. Assembled from
 * parts so that a search of this repository for it finds no match.
 */
const REFERENCE_NAME = ["ma", "na"].join("")
const REFERENCE_PREFIX = new RegExp(
  `(?<![a-z])${REFERENCE_NAME}-|data-${REFERENCE_NAME}`,
  "gi"
)

/** Tokens the component restyles depend on. */
const RESTYLE_TOKENS = [
  "newt-space-4",
  "newt-space-5",
  "newt-space-6",
  "newt-space-8",
  "newt-radius-xl",
  "newt-control-xs",
  "newt-control-sm",
  "newt-control-md",
  "newt-font-size-md",
  "newt-font-size-lg",
  "newt-line-height-tight",
  "newt-font-weight-normal",
  "newt-font-weight-medium",
  "newt-font-weight-semibold",
  "newt-duration-instant",
  "newt-duration-slow",
  "newt-ease-in",
  "newt-ease-out",
  "newt-ease-overlay",
  "newt-focus-ring",
  "newt-border-subtle",
  "newt-border-strong",
  "newt-text-danger",
  "newt-text-brand",
  "newt-success",
]
const THEMED_TOKENS = [
  "newt-focus-ring",
  "newt-border-subtle",
  "newt-border-strong",
  "newt-text-danger",
  "newt-text-brand",
  "newt-success",
]
const TEXT_TOKENS = [
  "newt-text-primary",
  "newt-text-message",
  "newt-text-secondary",
  "newt-text-muted",
  "newt-text-link",
  "newt-text-danger",
  "newt-text-brand",
]
const SURFACE_TOKENS = ["newt-bg-base", "newt-bg-surface", "newt-bg-elevated"]
/*
 * An error line also shows inside floating surfaces such as a modal form, so
 * the danger text is held to the same ratio there; so is the brand colour a
 * tab indicator draws there, and the label text of a tooltip bubble.
 */
const FLOATING_TEXT_PAIRS = [
  ["newt-text-primary", "newt-bg-floating"],
  ["newt-text-danger", "newt-bg-floating"],
  ["newt-text-brand", "newt-bg-floating"],
] as const
/*
 * Colours that carry meaning without being text, such as the variant icon of
 * a toast on its floating surface. WCAG 1.4.11 asks 3:1 of them. The danger
 * fill fails on the dark surface, so a danger icon takes the danger text colour.
 */
const FLOATING_GRAPHIC_PAIRS = [
  ["newt-text-link", "newt-bg-floating"],
  ["newt-online", "newt-bg-floating"],
  ["newt-idle", "newt-bg-floating"],
  ["newt-text-danger", "newt-bg-floating"],
] as const

/*
 * Syntax colours draw on the code block surface, which is translucent and so
 * takes the colour of whatever it sits on: a message, a card, or a modal.
 */
const SYNTAX_TOKENS = [
  "newt-code-keyword",
  "newt-code-string",
  "newt-code-comment",
  "newt-code-function",
]
const CODE_HOST_SURFACES = [...SURFACE_TOKENS, "newt-bg-floating"]

/*
 * Fills that carry `--newt-on-accent` label text: the primary, success and
 * danger buttons. The status green stays a graphic colour; the success
 * button has its own fill so its label stays readable.
 */
const ACCENT_FILLS = ["newt-brand", "newt-success", "newt-danger"]

/*
 * Custom properties a parent component or the consumer sets on purpose, such
 * as a swatch colour or a scrollbar inset. They are not tokens, so tokens.css
 * does not declare them.
 */
const COMPONENT_PROPERTIES = new Set([
  "newt-app-launcher-sheet-height",
  "newt-avatar-group-ring",
  "newt-member-name-color",
  "newt-message-group-avatar-size",
  "newt-message-group-gap",
  "newt-scrollbar-inset-end",
  "newt-scrollbar-inset-start",
  "newt-scrollbar-thumb",
  "newt-scrollbar-thumb-hover",
  "newt-scrollbar-thumb-max-height",
  "newt-scrollbar-thumb-width",
  "newt-slash-suggestions-max-width",
  "newt-slider-at",
  "newt-status-ring",
  "newt-swatch",
])

function files(dir: string, extension: RegExp): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const target = path.join(dir, entry.name)
    if (entry.isDirectory()) return files(target, extension)
    return extension.test(entry.name) ? [target] : []
  })
}

const relative = (file: string) => path.relative(REPO, file)

const { dark, light } = parseTokensCss(
  readFileSync(
    fileURLToPath(new URL("../../registry/html/tokens.css", import.meta.url)),
    "utf8"
  )
)
const themes = { dark, light: { ...dark, ...light } }

const stylesheets = files(HTML_COMPONENTS, /\.css$/).map((file) => ({
  name: relative(file),
  source: readFileSync(file, "utf8"),
}))
const componentSources = [
  ...stylesheets,
  ...SOURCE_ROOTS.flatMap((root) =>
    files(path.join(REPO, root), /\.(tsx?|vue)$/)
  ).map((file) => ({
    name: relative(file),
    source: readFileSync(file, "utf8"),
  })),
]
const registryFiles = REGISTRY_ROOTS.flatMap((root) =>
  files(path.join(REPO, root), /\.(css|html|js|tsx?|vue|json)$/)
).map((file) => ({ name: relative(file), source: readFileSync(file, "utf8") }))

/*
 * The starter apps ship their own copy of the dark token set, so a component
 * added to a fresh starter reads every token it needs.
 */
const STARTER_STYLESHEETS = [
  "templates/next-template/app/globals.css",
  "templates/nuxt-template/app/assets/css/main.css",
]

const squash = (value: string) => value.replace(/\s+/g, " ").trim()

function starterTokens(file: string): Map<string, string> {
  const source = readFileSync(path.join(REPO, file), "utf8")
  return new Map(
    [...source.matchAll(/(?<![\w-])--(newt-[a-z0-9-]+):\s*([^;]+);/g)].map(
      ([, name = "", value = ""]) => [name, squash(value)]
    )
  )
}

describe("tokens.css contract", () => {
  it.each(STARTER_STYLESHEETS)("mirrors every dark token in %s", (file) => {
    const declared = starterTokens(file)
    const drift = Object.entries(dark)
      .filter(([name, value]) => declared.get(name) !== squash(value))
      .map(([name, value]) => `${name}: ${declared.get(name)} != ${value}`)
    expect(drift).toEqual([])
  })

  it("has sources to check", () => {
    expect(stylesheets.length).toBeGreaterThan(40)
    expect(componentSources.length).toBeGreaterThan(200)
  })

  it("declares every token the restyles use", () => {
    expect(RESTYLE_TOKENS.filter((name) => !(name in dark))).toEqual([])
  })

  it("gives every themed token a light value", () => {
    expect(THEMED_TOKENS.filter((name) => !(name in light))).toEqual([])
  })

  it.each(["dark", "light"] as const)(
    "keeps status graphics visible on floating surfaces (%s)",
    (theme) => {
      const values = themes[theme]
      const failures = FLOATING_GRAPHIC_PAIRS.map(([graphic, surface]) => ({
        pair: `${graphic} on ${surface}`,
        ratio: contrastRatio(values[graphic] ?? "", values[surface] ?? ""),
      })).filter(({ ratio }) => ratio < 3)
      expect(failures).toEqual([])
    }
  )

  it.each(["dark", "light"] as const)(
    "keeps text readable on every surface (%s)",
    (theme) => {
      const values = themes[theme]
      const pairs = [
        ...TEXT_TOKENS.flatMap((text) =>
          SURFACE_TOKENS.map((surface) => [text, surface] as const)
        ),
        ...FLOATING_TEXT_PAIRS,
      ]
      const failures = pairs
        .map(([text, surface]) => ({
          pair: `${text} on ${surface}`,
          ratio: contrastRatio(values[text] ?? "", values[surface] ?? ""),
        }))
        .filter(({ ratio }) => ratio < 4.5)
      expect(failures).toEqual([])
    }
  )

  it.each(["dark", "light"] as const)(
    "keeps code syntax readable on the code surface (%s)",
    (theme) => {
      const values = themes[theme]
      const failures = SYNTAX_TOKENS.flatMap((syntax) =>
        CODE_HOST_SURFACES.map((surface) => ({
          pair: `${syntax} on newt-code-bg over ${surface}`,
          ratio: contrastRatio(
            values[syntax] ?? "",
            composite(values["newt-code-bg"] ?? "", values[surface] ?? "")
          ),
        }))
      ).filter(({ ratio }) => ratio < 4.5)
      expect(failures).toEqual([])
    }
  )

  it.each(["dark", "light"] as const)(
    "keeps label text readable on accent fills (%s)",
    (theme) => {
      const values = themes[theme]
      const failures = ACCENT_FILLS.map((fill) => ({
        pair: `newt-on-accent on ${fill}`,
        ratio: contrastRatio(
          values["newt-on-accent"] ?? "",
          values[fill] ?? ""
        ),
      })).filter(({ ratio }) => !(ratio >= 4.5))
      expect(failures).toEqual([])
    }
  )

  it.each(componentSources)(
    "$name references only declared tokens",
    ({ source }) => {
      const local = assignedTokens(source)
      const undeclared = tokenReferences(source)
        .map(({ name }) => name)
        .filter(
          (name) =>
            !(name in dark) &&
            !(name in light) &&
            !local.has(name) &&
            !COMPONENT_PROPERTIES.has(name)
        )
      expect([...new Set(undeclared)]).toEqual([])
    }
  )

  it.each(registryFiles)(
    "$name carries no trace of the reference project",
    ({ source }) => {
      expect(source.match(REFERENCE_PREFIX) ?? []).toEqual([])
    }
  )

  it.each(stylesheets)(
    "$name guards every animation behind reduced motion",
    ({ source }) => {
      expect(isMotionGuarded(source)).toBe(true)
    }
  )

  it.each(stylesheets)("$name survives a stale tokens file", ({ source }) => {
    const unguarded = tokenReferences(source)
      .filter(
        ({ name, fallback }) => RESTYLE_TOKENS.includes(name) && !fallback
      )
      .map(({ name }) => name)
    expect(unguarded).toEqual([])
  })
})
