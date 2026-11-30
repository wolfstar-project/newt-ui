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

/** One style rule: its selectors and its declarations, comments removed. */
interface StyleRule {
  readonly selectors: readonly string[]
  readonly body: string
  /** The prelude of the `@media` block around it, or `""` at top level. */
  readonly media: string
}

/** The text between the brace at `open` and the brace that closes it. */
function blockBody(text: string, open: number): string {
  let depth = 0
  for (let index = open; index < text.length; index += 1) {
    if (text[index] === "{") depth += 1
    if (text[index] === "}") depth -= 1
    if (depth === 0) return text.slice(open + 1, index)
  }
  return text.slice(open + 1)
}

/**
 * The style rules of a stylesheet, with the `@media` prelude each sits in.
 * `@supports`, `@layer` and `@container` are read through; `@keyframes` and
 * other at-rules that hold no style rules are skipped.
 */
function styleRules(css: string, media = ""): StyleRule[] {
  const rules: StyleRule[] = []
  let index = 0
  while (index < css.length) {
    const open = css.indexOf("{", index)
    if (open < 0) break
    const prelude = css
      .slice(index, open)
      .replace(/^[\s;}]+/, "")
      .trim()
    const body = blockBody(css, open)
    index = open + body.length + 2
    if (prelude.startsWith("@media")) {
      rules.push(...styleRules(body, prelude.slice("@media".length).trim()))
    } else if (/^@(?:supports|layer|container)\b/.test(prelude)) {
      rules.push(...styleRules(body, media))
    } else if (!prelude.startsWith("@")) {
      rules.push({
        selectors: prelude
          .split(",")
          .map((part) => part.trim().replace(/\s+/g, " ")),
        body,
        media,
      })
    }
  }
  return rules
}

const isReduce = (media: string) =>
  /\(\s*prefers-reduced-motion\s*:\s*reduce\s*\)/.test(media) &&
  !/(?<![\w-])not(?![\w-])/.test(media)

const isNoPreference = (media: string) =>
  /\(\s*prefers-reduced-motion\s*:\s*no-preference\s*\)/.test(media) &&
  !/(?<![\w-])not(?![\w-])/.test(media)

/** A declaration that starts an animation: `animation` or its name, not `none`. */
const startsAnimation = (body: string) =>
  [...body.matchAll(/(?<![\w-])animation(?:-name)?\s*:\s*([^;}]*)/g)].some(
    ([, value = ""]) => !/^none\b/.test(value.trim())
  )

/**
 * Whether every animation in a stylesheet stops for a reader who asks for
 * reduced motion. Each selector that starts an animation must be named by a
 * rule inside `@media (prefers-reduced-motion: reduce)` that sets an
 * `animation` property, or by a reduce rule on `*`; or the animation sits
 * inside a `no-preference` query. Comments, negated queries and a reduce
 * rule for another element do not count. A stylesheet with no animation
 * passes.
 */
export function isMotionGuarded(css: string): boolean {
  const rules = styleRules(css.replace(/\/\*[\s\S]*?\*\//g, ""))
  const stopped = new Set(
    rules
      .filter(
        (rule) =>
          isReduce(rule.media) &&
          /(?<![\w-])animation[\w-]*\s*:/.test(rule.body)
      )
      .flatMap((rule) => rule.selectors)
  )
  if (stopped.has("*")) return true
  return rules
    .filter(
      (rule) =>
        !isReduce(rule.media) &&
        !isNoPreference(rule.media) &&
        startsAnimation(rule.body)
    )
    .every((rule) => rule.selectors.every((selector) => stopped.has(selector)))
}
