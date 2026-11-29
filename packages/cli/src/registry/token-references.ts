/*
 * Readers for how a registry source uses the `--newt-*` tokens. The token
 * contract test runs them over every reference stylesheet and component.
 */

/** One `var(--newt-*)` read: the token name without `--`, and its fallback. */
export type TokenReference = {
  name: string
  fallback: string | undefined
}

/** The text from `start` up to the `)` that closes the enclosing `var(`. */
function fallbackAt(source: string, start: number): string | undefined {
  let depth = 0
  for (let index = start; index < source.length; index += 1) {
    const character = source[index]
    if (character === "(") depth += 1
    if (character === ")") {
      if (depth === 0) return source.slice(start, index).trim() || undefined
      depth -= 1
    }
  }
  return undefined
}

/**
 * Every `var(--newt-*)` in a source, CSS or a Tailwind arbitrary value alike,
 * nested reads included. The fallback is the text after the comma, trimmed;
 * a nested `var()` fallback is kept whole.
 */
export function tokenReferences(source: string): TokenReference[] {
  return [...source.matchAll(/var\(\s*--(newt-[\w-]+)\s*/g)].map((match) => {
    const end = match.index + match[0].length
    return {
      name: match[1] ?? "",
      fallback: source[end] === "," ? fallbackAt(source, end + 1) : undefined,
    }
  })
}

/**
 * The `--newt-*` names a source assigns itself: a CSS declaration, a
 * Tailwind arbitrary property (`[--newt-x:4px]`) or a style object key.
 * These are component-local variables, not tokens `tokens.css` must declare.
 */
export function assignedTokens(source: string): Set<string> {
  return new Set(
    [...source.matchAll(/--(newt-[\w-]+)["']?\s*:/g)].map(
      ([, name]) => name ?? ""
    )
  )
}

/**
 * Whether a stylesheet that animates also has an
 * `@media (prefers-reduced-motion: reduce)` rule. Comments do not count, nor
 * does a `no-preference` or negated query. A stylesheet with no animation
 * passes.
 */
export function isMotionGuarded(css: string): boolean {
  const code = css.replace(/\/\*[\s\S]*?\*\//g, "")
  const animates = /(?<![\w-])animation\s*:|@keyframes/.test(code)
  const guarded = [...code.matchAll(/@media\b([^{]*)\{/g)].some(
    ([, prelude = ""]) =>
      /\(\s*prefers-reduced-motion\s*:\s*reduce\s*\)/.test(prelude) &&
      !/(?<![\w-])not(?![\w-])/.test(prelude)
  )
  return !animates || guarded
}
