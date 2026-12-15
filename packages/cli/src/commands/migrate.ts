import { existsSync } from "node:fs"
import { readdir, readFile, writeFile } from "node:fs/promises"
import path from "node:path"

import { intro, outro } from "@clack/prompts"

import { rewriteElements } from "../utils/elements.js"
import { resolveCwd } from "../utils/fileSystem.js"
import { getConfig } from "../utils/get-config.js"
import { highlighter, logger } from "../utils/logger.js"
import { rewriteRtl } from "../utils/rtl.js"

export const MIGRATIONS = ["rtl", "elements"] as const
export type Migration = (typeof MIGRATIONS)[number]

export function isMigration(value: string): value is Migration {
  return MIGRATIONS.some((migration) => migration === value)
}

export interface MigrateOptions {
  migration: string
  cwd: string
  dryRun: boolean
}

const SOURCE = /\.(tsx|jsx|ts|js|vue)$/

/** Folders no migration reads: dependencies and build output. */
const SKIPPED = new Set([
  "node_modules",
  ".git",
  ".next",
  ".nuxt",
  ".output",
  ".turbo",
  "dist",
])

/** Every source file under `dir`, however deeply it nests, except `skip`. */
async function collect(dir: string, skip?: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true })
  const files: string[] = []
  for (const entry of entries) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      if (!SKIPPED.has(entry.name) && full !== skip) {
        files.push(...(await collect(full, skip)))
      }
    } else if (SOURCE.test(entry.name)) files.push(full)
  }
  return files
}

export async function migrate(options: MigrateOptions): Promise<void> {
  if (!isMigration(options.migration)) {
    logger.error(
      `Unknown migration "${options.migration}". Available: ${MIGRATIONS.join(", ")}.`
    )
    process.exitCode = 1
    return
  }

  const cwd = resolveCwd(options.cwd)
  const config = await getConfig(cwd)
  if (config === null) {
    logger.error(`No components.json in ${cwd}. Run \`newtui init\` first.`)
    process.exitCode = 1
    return
  }

  const uiDir = config.resolvedPaths.ui
  if (options.migration === "elements") {
    await migrateElements(
      cwd,
      uiDir,
      config.aliases.ui ?? `${config.aliases.components}/ui`,
      options.dryRun
    )
    return
  }
  if (!existsSync(uiDir)) {
    logger.error(`No components at ${uiDir}. Nothing to migrate.`)
    process.exitCode = 1
    return
  }

  intro(
    highlighter.bold(
      options.dryRun ? "Migrate to RTL (dry run)" : "Migrate to RTL"
    )
  )

  let touched = 0
  for (const file of await collect(uiDir)) {
    const source = await readFile(file, "utf8")
    const { code, changes } = rewriteRtl(source)
    if (changes.length === 0) continue

    touched += 1
    logger.info(highlighter.info(path.relative(cwd, file)))
    // Repeats collapse: the same rewrite five times in a file is one line.
    for (const change of new Set(changes)) logger.info(`  ${change}`)
    if (!options.dryRun) await writeFile(file, code, "utf8")
  }

  outro(
    touched === 0
      ? "Nothing to change: these components already use logical properties."
      : options.dryRun
        ? `${touched} file${touched === 1 ? "" : "s"} would change. Run without --dry-run to apply.`
        : `${touched} file${touched === 1 ? "" : "s"} rewritten. Check them under \`dir="rtl"\` before committing.`
  )
}

/**
 * Rewrites a project's own files, not the installed components: a use of a
 * registry component becomes its element where that is mechanical, and is
 * reported where it is not. The installed component files are the thing being
 * replaced, so they stay.
 */
async function migrateElements(
  cwd: string,
  uiDir: string,
  uiAlias: string,
  dryRun: boolean
): Promise<void> {
  intro(
    highlighter.bold(
      dryRun ? "Migrate to elements (dry run)" : "Migrate to elements"
    )
  )

  let touched = 0
  let toReview = 0
  // Imports are recognised by a `/ui/<name>` path. An alias that does not end
  // in `ui` would make every file look clean, so say so instead.
  if (!/(?:^|\/)ui$/.test(uiAlias)) {
    toReview += 1
    logger.warn(
      `review: aliases.ui is "${uiAlias}", but only imports ending in /ui/<name> are recognised. Components imported through it are skipped.`
    )
  }
  for (const file of await collect(cwd, uiDir)) {
    const source = await readFile(file, "utf8")
    const { code, changes, review } = rewriteElements(source)
    if (changes.length === 0 && review.length === 0) continue

    logger.info(highlighter.info(path.relative(cwd, file)))
    for (const change of new Set(changes)) logger.info(`  ${change}`)
    for (const note of new Set(review)) {
      toReview += 1
      logger.warn(`  review: ${note}`)
    }
    if (changes.length === 0) continue
    touched += 1
    if (!dryRun) await writeFile(file, code, "utf8")
  }

  const rewritten =
    touched === 0
      ? "No file was changed."
      : `${touched} file${touched === 1 ? "" : "s"} ${dryRun ? "would change. Run without --dry-run to apply" : "rewritten"}.`
  outro(
    toReview === 0
      ? touched === 0
        ? "Nothing to change: no file uses a newt/ui component."
        : `${rewritten} Nothing needs review.`
      : `${rewritten} ${toReview} ${toReview === 1 ? "note needs" : "notes need"} a look.`
  )
}
