/*
 * What the commands need to know about the project they run in.
 */
import path from "node:path"

import { z } from "zod"

import { TOKENS_IMPORT } from "./catalog.js"
import { findFirstExisting, readFileIfExists } from "./fileSystem.js"
import {
  CSS_CANDIDATES,
  NEXT_CONFIG_CANDIDATES,
  NUXT_CONFIG_CANDIDATES,
  SVELTE_CONFIG_CANDIDATES,
  VITE_CONFIG_CANDIDATES,
  type BundlerName,
  type ProjectFramework,
} from "./options.js"

const dependencyMap = z.record(z.string(), z.unknown()).optional()
const packageJsonSchema = z.object({
  version: z.string().optional(),
  dependencies: dependencyMap,
  devDependencies: dependencyMap,
})

async function readPackageJson(file: string) {
  const raw = await readFileIfExists(file)
  if (raw === null) return undefined
  try {
    return packageJsonSchema.safeParse(JSON.parse(raw)).data
  } catch {
    return undefined
  }
}

/** The range a project declares for a package, or `undefined`. */
export async function declaredRange(
  cwd: string,
  name: string
): Promise<string | undefined> {
  const manifest = await readPackageJson(path.resolve(cwd, "package.json"))
  const range = z
    .string()
    .safeParse(
      manifest?.dependencies?.[name] ?? manifest?.devDependencies?.[name]
    )
  return range.success ? range.data : undefined
}

/** The version of a package installed in the project, or `undefined`. */
export async function installedVersion(
  cwd: string,
  name: string
): Promise<string | undefined> {
  const manifest = await readPackageJson(
    path.resolve(cwd, "node_modules", name, "package.json")
  )
  return manifest?.version
}

export async function detectFramework(cwd: string): Promise<ProjectFramework> {
  if (findFirstExisting(cwd, NEXT_CONFIG_CANDIDATES)) return "react"
  if (findFirstExisting(cwd, NUXT_CONFIG_CANDIDATES)) return "vue"
  if (findFirstExisting(cwd, SVELTE_CONFIG_CANDIDATES)) return "svelte"
  if (await declaredRange(cwd, "svelte")) return "svelte"
  if ((await declaredRange(cwd, "vue")) || (await declaredRange(cwd, "nuxt"))) {
    return "vue"
  }
  if (
    (await declaredRange(cwd, "react")) ||
    (await declaredRange(cwd, "next"))
  ) {
    return "react"
  }
  return "html"
}

/** Vue only: Nuxt has its own module, Vite needs a compiler option. */
export function detectBundler(cwd: string): BundlerName | undefined {
  if (findFirstExisting(cwd, NUXT_CONFIG_CANDIDATES)) return "nuxt"
  if (findFirstExisting(cwd, VITE_CONFIG_CANDIDATES)) return "vite"
  return undefined
}

/** The global stylesheet the project already has, relative to `cwd`. */
export function detectCss(cwd: string): string | undefined {
  return findFirstExisting(cwd, CSS_CANDIDATES)
}

/** How a stylesheet gets the tokens today. */
export type TokensState = "imported" | "copied" | "missing"

export function tokensState(css: string): TokensState {
  if (css.includes(TOKENS_IMPORT)) return "imported"
  /* what `init` wrote before the elements: the values themselves */
  return css.includes("--newt-bg-base") ? "copied" : "missing"
}

/** The stylesheet with the tokens imported, after `@charset` if it has one. */
export function withTokensImport(css: string): string {
  const line = `@import "${TOKENS_IMPORT}";\n`
  const charset = /^@charset[^;]*;[ \t]*\r?\n?/.exec(css)?.[0] ?? ""
  return `${charset}${line}${css.slice(charset.length)}`
}
