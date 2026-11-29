/**
 * The `--newt-*` design tokens, expressed once and projected into both Tailwind
 * versions so a single registry serves v3 and v4 consumers.
 *
 * Source of truth for the values: `packages/cli/registry/html/tokens.css`.
 *
 * - Tailwind v3 reads `tailwindV3Theme` and merges it into `theme.extend` of
 *   the user's `tailwind.config.ts`.
 * - Tailwind v4 reads `tailwindV4Theme` and writes it into an `@theme` block;
 *   there is no JS config in v4, utilities are generated from these namespaced
 *   custom properties (`--color-*` yields `bg-*`/`text-*`/`border-*`, etc).
 *
 * Both forms point at the same raw `--newt-*` variables, which are emitted
 * separately as `cssVars.dark` — so a consumer can still restyle the library by
 * overriding one variable, exactly like the plain HTML/CSS distribution.
 */

/** Owner contract for a `--newt-*` token lookup — indexable by an arbitrary
 * token name without widening the literal values away to `Record`. */
export interface NewtTokenMap {
  readonly [token: string]: string
}

/** Raw token values, written to `:root` / the dark selector. */
export const newtTokens: NewtTokenMap = {
  "newt-space-1": "4px",
  "newt-space-2": "8px",
  "newt-space-3": "12px",
  "newt-space-4": "16px",
  "newt-space-5": "20px",
  "newt-space-6": "24px",
  "newt-space-8": "32px",
  "newt-font-size-xs": "12px",
  "newt-font-size-sm": "14px",
  "newt-line-height-normal": "1.5",
  "newt-font-size-md": "16px",
  "newt-font-size-lg": "20px",
  "newt-line-height-tight": "1.25",
  "newt-font-weight-normal": "400",
  "newt-font-weight-medium": "500",
  "newt-font-weight-semibold": "600",
  "newt-font-size-expression": "32px",
  "newt-expressions-width": "512px",
  "newt-expressions-height": "496px",
  "newt-expressions-target-size": "48px",
  "newt-expressions-preview-size": "96px",

  "newt-bg-base": "#2c2d32",
  "newt-bg-surface": "#323339",
  "newt-bg-elevated": "#36373e",
  "newt-bg-floating": "#393a41",
  "newt-bg-input": "rgba(0, 0, 0, 0.078)",
  "newt-bg-input-elevated": "#3c3d45",
  "newt-bg-hover": "rgba(151, 151, 159, 0.122)",
  "newt-bg-active": "rgba(151, 151, 159, 0.161)",
  "newt-bg-message-hover": "rgba(2, 2, 2, 0.06)",
  "newt-border": "rgba(151, 151, 159, 0.2)",
  "newt-border-subtle": "rgba(151, 151, 159, 0.122)",
  "newt-border-strong": "rgba(151, 151, 159, 0.439)",
  "newt-focus-ring": "#6aa8f4",
  "newt-text-primary": "#ffffff",
  "newt-text-secondary": "#c5c6ca",
  "newt-text-message": "#f3f3f4",
  "newt-text-muted": "#abacb2",
  "newt-text-link": "#76aff6",
  "newt-text-danger": "#ffa09b",
  "newt-text-brand": "#94a8ff",
  "newt-brand": "#5865f2",
  "newt-brand-hover": "#4452bb",
  "newt-brand-active": "#3a48a3",
  "newt-online": "#23a55a",
  "newt-success": "#1d8749",
  "newt-idle": "#f0b232",
  "newt-dnd": "#f23f43",
  "newt-offline": "#80848e",
  "newt-streaming": "#593695",
  "newt-danger": "#d22d39",
  "newt-danger-hover": "#a9232e",
  "newt-mention-text": "#cdd7ff",
  "newt-mention-role": "#f3b95f",
  "newt-on-accent": "#ffffff",
  "newt-overlay": "rgba(0, 0, 0, 0.6)",
  "newt-spoiler": "#1a1a1e",
  "newt-spoiler-hover": "#232328",
  "newt-code-bg": "rgba(88, 101, 242, 0.078)",
  "newt-embed-bg": "rgba(255, 255, 255, 0.05)",
  "newt-embed-border": "rgba(255, 255, 255, 0.08)",
  "newt-code-keyword": "#75aede",
  "newt-code-string": "#d39c85",
  "newt-code-comment": "#8ab477",
  "newt-code-function": "#dcdcaa",
  "newt-font-sans":
    '"Inter", "gg sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  "newt-font-mono":
    '"JetBrains Mono", ui-monospace, "SF Mono", Menlo, monospace',
  "newt-font-display": '"Inter", sans-serif',
  "newt-radius-sm": "4px",
  "newt-radius-md": "8px",
  "newt-radius-lg": "12px",
  "newt-radius-xl": "16px",
  "newt-radius-full": "9999px",
  "newt-embed-max-width": "520px",
  "newt-control-xs": "24px",
  "newt-control-sm": "32px",
  "newt-control-md": "40px",
  "newt-shadow-elevation-low":
    "0 1px 0 rgba(0,0,0,0.2), 0 1.5px 0 rgba(0,0,0,0.05), 0 2px 0 rgba(0,0,0,0.05)",
  "newt-shadow-elevation-high": "0 8px 16px rgba(0,0,0,0.24)",
  "newt-ease": "cubic-bezier(0.3, 0.7, 0.4, 1)",
  // Writing direction as a multiplier: 1 in LTR, -1 under [dir="rtl"]. A
  // sideways transform multiplies its offset by it instead of branching.
  "newt-dir": "1",
  "newt-duration-fast": "100ms",
  "newt-duration-base": "150ms",
  "newt-duration-instant": "50ms",
  "newt-duration-slow": "200ms",
  "newt-ease-in": "ease-in",
  "newt-ease-out": "ease-out",
  "newt-ease-overlay": "cubic-bezier(0.2, 0, 0, 1)",
}

/**
 * Light-surface values, mirroring the `.newt-light` block of `tokens.css`.
 * `newtui init` lays them over `newtTokens` to write one complete light
 * `:root`, and puts the dark values under the project's dark selector.
 */
export const newtTokensLight: NewtTokenMap = {
  "newt-bg-base": "#f3f3f4",
  "newt-bg-surface": "#fbfbfb",
  "newt-bg-elevated": "#fbfbfb",
  "newt-bg-floating": "#ffffff",
  "newt-bg-input": "rgba(0, 0, 0, 0.02)",
  "newt-bg-input-elevated": "#ffffff",
  "newt-bg-hover": "rgba(151, 151, 159, 0.122)",
  "newt-bg-active": "rgba(151, 151, 159, 0.161)",
  "newt-bg-message-hover": "rgba(6, 6, 7, 0.03)",
  "newt-border": "rgba(151, 151, 159, 0.4)",
  "newt-border-subtle": "rgba(151, 151, 159, 0.278)",
  "newt-border-strong": "rgba(151, 151, 159, 0.522)",
  "newt-focus-ring": "#408eec",
  "newt-text-primary": "#28282d",
  "newt-text-secondary": "#595a63",
  "newt-text-message": "#2e2e34",
  "newt-text-muted": "#6c6d76",
  "newt-text-link": "#006dd4",
  "newt-text-danger": "#b92733",
  "newt-text-brand": "#525fe0",
  "newt-brand": "#5865f2",
  "newt-brand-hover": "#4452bb",
  "newt-brand-active": "#3a48a3",
  "newt-online": "#24934e",
  "newt-success": "#218747",
  "newt-idle": "#af7615",
  "newt-dnd": "#da373c",
  "newt-offline": "#80848e",
  "newt-streaming": "#593695",
  "newt-danger": "#d22d39",
  "newt-danger-hover": "#a9232e",
  "newt-mention-text": "#2e3c88",
  "newt-mention-role": "#a06a00",
  "newt-spoiler": "#d4d7dc",
  "newt-spoiler-hover": "#c4c9ce",
  "newt-code-bg": "rgba(88, 101, 242, 0.039)",
  "newt-embed-bg": "rgba(6, 6, 7, 0.03)",
  "newt-embed-border": "rgba(6, 6, 7, 0.08)",
  "newt-code-keyword": "#0000ff",
  "newt-code-string": "#a31515",
  "newt-code-comment": "#007e00",
  "newt-code-function": "#795e26",
  "newt-shadow-elevation-low":
    "0 1px 0 rgba(6,6,7,0.1), 0 1.5px 0 rgba(6,6,7,0.025), 0 2px 0 rgba(6,6,7,0.025)",
  "newt-shadow-elevation-high": "0 8px 16px rgba(6,6,7,0.16)",
}

/** Colour tokens, in the order the docs sidebar and the token table use. */
const COLORS = [
  "bg-base",
  "bg-surface",
  "bg-elevated",
  "bg-floating",
  "bg-input",
  "bg-input-elevated",
  "bg-hover",
  "bg-active",
  "bg-message-hover",
  "border",
  "border-subtle",
  "border-strong",
  "focus-ring",
  "text-primary",
  "text-secondary",
  "text-message",
  "text-muted",
  "text-link",
  "text-danger",
  "text-brand",
  "brand",
  "brand-hover",
  "brand-active",
  "online",
  "success",
  "idle",
  "dnd",
  "offline",
  "streaming",
  "danger",
  "danger-hover",
  "mention-text",
  "mention-role",
  "on-accent",
  "overlay",
  "spoiler",
  "spoiler-hover",
  "code-bg",
  "embed-bg",
  "embed-border",
  "code-keyword",
  "code-string",
  "code-comment",
  "code-function",
] as const

/*
 * Only names Tailwind's default theme does not already define. `--radius-md`,
 * `--font-sans` or `--font-mono` would restyle every page of the app that
 * installs newt/ui, not just its components, so the radii and the sans/mono
 * stacks stay raw `--newt-*` variables and the components reach them through
 * Tailwind's own `rounded-*` / `font-*` scale.
 */
const FONTS = ["display"] as const
const SHADOWS = ["elevation-low", "elevation-high"] as const
/** Control heights, for `h-newt-control-*` and `min-h-newt-control-*`. */
const CONTROLS = ["xs", "sm", "md"] as const

/** Owner contract for the `@theme` entries below — same indexable shape as
 * `NewtTokenMap`, kept distinct to name the Tailwind v4 side of the contract. */
export interface TailwindV4Theme {
  readonly [property: string]: string
}

/**
 * Tailwind v4 `@theme` entries. Each one aliases the matching `--newt-*`
 * variable rather than duplicating its value, so overriding the variable at
 * runtime still restyles every generated utility.
 */
export const tailwindV4Theme: TailwindV4Theme = {
  ...Object.fromEntries(
    COLORS.map((name) => [`--color-newt-${name}`, `var(--newt-${name})`])
  ),
  ...Object.fromEntries(
    FONTS.map((name) => [`--font-${name}`, `var(--newt-font-${name})`])
  ),
  ...Object.fromEntries(
    SHADOWS.map((name) => [`--shadow-${name}`, `var(--newt-shadow-${name})`])
  ),
  ...Object.fromEntries(
    CONTROLS.map((name) => [
      `--height-newt-control-${name}`,
      `var(--newt-control-${name})`,
    ])
  ),
  "--ease-newt": "var(--newt-ease)",
  "--ease-newt-in": "var(--newt-ease-in)",
  "--ease-newt-out": "var(--newt-ease-out)",
  "--ease-newt-overlay": "var(--newt-ease-overlay)",
  "--transition-duration-instant": "var(--newt-duration-instant)",
  "--transition-duration-fast": "var(--newt-duration-fast)",
  "--transition-duration-base": "var(--newt-duration-base)",
  "--transition-duration-slow": "var(--newt-duration-slow)",
}

/**
 * Owner contract for the v3 `theme.extend` block — names each Tailwind
 * extension bucket instead of collapsing them into an unsafe `Record<string,
 * unknown>`, so every value keeps a concrete `string` contract.
 */
export interface TailwindV3Theme {
  colors: { newt: Record<string, string> }
  fontFamily: Record<string, string>
  boxShadow: Record<string, string>
  height: Record<string, string>
  minHeight: Record<string, string>
  transitionTimingFunction: Record<string, string>
  transitionDuration: Record<string, string>
}

/**
 * Tailwind v3 `theme.extend`. Same utilities, expressed the way a v3 JS config
 * expects them.
 */
export const tailwindV3Theme: TailwindV3Theme = {
  colors: {
    newt: Object.fromEntries(
      COLORS.map((name) => [
        name === "border" ? "border" : name,
        `var(--newt-${name})`,
      ])
    ),
  },
  fontFamily: Object.fromEntries(
    FONTS.map((name) => [name, `var(--newt-font-${name})`])
  ),
  boxShadow: Object.fromEntries(
    SHADOWS.map((name) => [name, `var(--newt-shadow-${name})`])
  ),
  height: Object.fromEntries(
    CONTROLS.map((name) => [
      `newt-control-${name}`,
      `var(--newt-control-${name})`,
    ])
  ),
  minHeight: Object.fromEntries(
    CONTROLS.map((name) => [
      `newt-control-${name}`,
      `var(--newt-control-${name})`,
    ])
  ),
  transitionTimingFunction: {
    newt: "var(--newt-ease)",
    "newt-in": "var(--newt-ease-in)",
    "newt-out": "var(--newt-ease-out)",
    "newt-overlay": "var(--newt-ease-overlay)",
  },
  transitionDuration: {
    instant: "var(--newt-duration-instant)",
    fast: "var(--newt-duration-fast)",
    base: "var(--newt-duration-base)",
    slow: "var(--newt-duration-slow)",
  },
}
