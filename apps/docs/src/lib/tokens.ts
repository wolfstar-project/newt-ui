import { readFileSync } from "node:fs"
import { resolve } from "node:path"

/*
 * The token values, read from the stylesheet that declares them. `node:fs` for
 * the same reason as `meta.ts`: `blume.config.ts` imports this before Vite.
 */
const css = readFileSync(
  resolve(process.cwd(), "../../packages/cli/registry/html/tokens.css"),
  "utf8"
).replaceAll(/\/\*[\s\S]*?\*\//g, "")

function declarations(selector: RegExp): Readonly<Record<string, string>> {
  const body = selector.exec(css)?.[1]
  if (body === undefined) {
    throw new Error(`tokens.css has no block matching ${selector.source}.`)
  }
  return Object.fromEntries(
    [...body.matchAll(/--(newt-[a-z0-9-]+):\s*([^;]+);/g)].map((match) => [
      match[1] ?? "",
      (match[2] ?? "").replaceAll(/\s+/g, " ").trim(),
    ])
  )
}

export const newtTokens = declarations(/^:root\s*\{([^}]*)\}/m)
export const newtTokensLight = declarations(
  /\[data-newt-theme="light"\]\s*\{([^}]*)\}/
)
