/*
 * The command a docs page shows, spelled out for every package manager. Pure
 * data: `PmTabs.astro` renders every variant and CSS shows the one the reader
 * picked.
 *
 * The list and the spellings follow npmx.dev, npm first: it is the default
 * for a reader who has not picked one.
 */

export const PACKAGE_MANAGERS = [
  "npm",
  "pnpm",
  "yarn",
  "bun",
  "deno",
  "vlt",
  "vp",
  "nub",
  "ni",
  "upm",
] as const
export type PackageManager = (typeof PACKAGE_MANAGERS)[number]

export const DEFAULT_PACKAGE_MANAGER: PackageManager = "npm"

/** A package to run once, or packages to add to the project. */
export type Command =
  | { readonly _tag: "run"; readonly cmd: string }
  | { readonly _tag: "install"; readonly packages: string }

export interface CommandVariant {
  readonly pm: PackageManager
  readonly text: string
}

interface Spelling {
  /** Downloads a package and runs its binary once. */
  readonly run: string
  /** Adds packages to the project; empty when the bare command does it. */
  readonly install: string
  /** Deno resolves npm packages through the `npm:` specifier. */
  readonly npmPrefix: boolean
}

const SPELLINGS = {
  npm: { run: "npx", install: "npm install", npmPrefix: false },
  pnpm: { run: "pnpm dlx", install: "pnpm add", npmPrefix: false },
  yarn: { run: "yarn dlx", install: "yarn add", npmPrefix: false },
  bun: { run: "bunx", install: "bun add", npmPrefix: false },
  /* `-A`: the CLI reads the project and writes files. */
  deno: { run: "deno run -A", install: "deno add", npmPrefix: true },
  vlt: { run: "vlx", install: "vlt install", npmPrefix: false },
  vp: { run: "vp dlx", install: "vp add", npmPrefix: false },
  nub: { run: "nubx", install: "nub add", npmPrefix: false },
  ni: { run: "nlx", install: "ni", npmPrefix: false },
  upm: { run: "upx", install: "upm add", npmPrefix: false },
} as const satisfies Record<PackageManager, Spelling>

function specifier(pm: PackageManager, name: string): string {
  return SPELLINGS[pm].npmPrefix ? `npm:${name}` : name
}

/** `pkg args...` run once: the first word is the package. */
function runText(pm: PackageManager, cmd: string): string {
  const [pkg, ...args] = cmd.split(" ")
  return [SPELLINGS[pm].run, specifier(pm, pkg), ...args].join(" ")
}

function installText(pm: PackageManager, packages: string): string {
  const names = packages.split(/\s+/).map((name) => specifier(pm, name))
  return [SPELLINGS[pm].install, ...names].join(" ")
}

export function commandVariants(command: Command): readonly CommandVariant[] {
  return PACKAGE_MANAGERS.map((pm) => ({
    pm,
    text:
      command._tag === "install"
        ? installText(pm, command.packages)
        : runText(pm, command.cmd),
  }))
}
