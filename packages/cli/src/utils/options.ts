/**
 * Static option tables for the `newtui` CLI.
 *
 * Everything here is declared `as const` so the derived union types stay in
 * sync with the values the argv parser and the commands actually accept.
 */

export const COMMANDS = [
  "init",
  "add",
  "list",
  "search",
  "view",
  "info",
  "mcp",
  "migrate",
  "apply",
  "preset",
] as const
export type CommandName = (typeof COMMANDS)[number]

export const PACKAGE_MANAGERS = ["npm", "yarn", "pnpm", "bun"] as const
export type PackageManager = (typeof PACKAGE_MANAGERS)[number]

/** The framework an older `components.json` names. */
export const FRAMEWORKS = ["react", "vue"] as const

/** What `init` tailors its instructions to; the elements work in all. */
export const PROJECT_FRAMEWORKS = ["react", "vue", "svelte", "html"] as const
export type ProjectFramework = (typeof PROJECT_FRAMEWORKS)[number]

/**
 * The build tool a Vue project uses. Only Vue projects need this — it decides
 * which stylesheet `init` looks for and which setup instructions it prints.
 * Earlier releases of the Vue CLI stored these values under `framework`;
 * `config.ts` migrates such a `components.json` on read.
 */
export const BUNDLERS = ["nuxt", "vite"] as const
export type BundlerName = (typeof BUNDLERS)[number]

export const BOOLEAN_FLAGS = [
  "all",
  "defaults",
  "dry-run",
  "help",
  "json",
  "legacy",
  "skip-install",
  "version",
  "yes",
] as const
export type BooleanFlag = (typeof BOOLEAN_FLAGS)[number]

export const STRING_FLAGS = [
  "bundler",
  "client",
  "css",
  "cwd",
  "dark-selector",
  "framework",
  "preset",
  "template",
  "type",
] as const
export type StringFlag = (typeof STRING_FLAGS)[number]

export const FLAG_ALIASES = {
  a: "all",
  b: "bundler",
  c: "cwd",
  d: "defaults",
  f: "framework",
  h: "help",
  t: "type",
  v: "version",
  y: "yes",
} as const

/** The shape `mri` produces for our flag set (values are unvalidated). */
export type Flags = Partial<Record<BooleanFlag | StringFlag, string | boolean>>

/** Nuxt config files `init` looks for when detecting a Vue project's bundler. */
export const NUXT_CONFIG_CANDIDATES = [
  "nuxt.config.ts",
  "nuxt.config.js",
  "nuxt.config.mjs",
] as const

/** Vite config files `init` looks for when detecting a Vue project's bundler. */
export const VITE_CONFIG_CANDIDATES = [
  "vite.config.ts",
  "vite.config.js",
  "vite.config.mjs",
] as const

/** Next.js config files `init` looks for when detecting a React project. */
export const NEXT_CONFIG_CANDIDATES = [
  "next.config.ts",
  "next.config.js",
  "next.config.mjs",
] as const

export const SVELTE_CONFIG_CANDIDATES = [
  "svelte.config.js",
  "svelte.config.ts",
] as const

/** Global stylesheets `init` looks for, in order. */
export const CSS_CANDIDATES = [
  "app/globals.css",
  "src/app/globals.css",
  "app/assets/css/main.css",
  "app/assets/css/tailwind.css",
  "assets/css/main.css",
  "styles/globals.css",
  "src/styles/globals.css",
  "src/app.css",
  "src/style.css",
  "src/index.css",
  "src/assets/main.css",
  "src/assets/index.css",
  "src/assets/css/main.css",
  "style.css",
  "styles.css",
] as const

export function isCommandName(value: string | undefined): value is CommandName {
  return COMMANDS.some((command) => command === value)
}

export function isProjectFramework(
  value: string | undefined
): value is ProjectFramework {
  return PROJECT_FRAMEWORKS.some((framework) => framework === value)
}

export function isBundlerName(value: string | undefined): value is BundlerName {
  return BUNDLERS.some((bundler) => bundler === value)
}

/** Read a flag that expects a value, ignoring `--flag` used without one. */
export function flagString(
  value: string | boolean | undefined
): string | undefined {
  if (value === undefined || value === true || value === false) return undefined
  return value.length > 0 ? value : undefined
}

/** Read a boolean flag, tolerating `--flag=true` style input. */
export function flagBoolean(value: string | boolean | undefined): boolean {
  return value === true || value === "true"
}

/**
 * `--template` names one of the four frameworks whose creator `init` knows how
 * to run. It is deliberately narrower than the preset's framework axis: every
 * other target is created by its own tool first.
 */
export function isPresetTemplateFlag(
  value: string
): value is "next" | "vite-react" | "vite-vue" | "nuxt" {
  return (
    value === "next" ||
    value === "vite-react" ||
    value === "vite-vue" ||
    value === "nuxt"
  )
}
