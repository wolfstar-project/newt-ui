import { existsSync } from "node:fs"
import { readdir } from "node:fs/promises"
import path from "node:path"

import { intro, outro } from "@clack/prompts"

import { ELEMENTS_PACKAGE, findItem } from "../utils/catalog.js"
import { readFileIfExists, resolveCwd } from "../utils/fileSystem.js"
import { getConfig } from "../utils/get-config.js"
import { highlighter, logger } from "../utils/logger.js"
import type { BundlerName, ProjectFramework } from "../utils/options.js"
import {
  declaredRange,
  detectBundler,
  detectCss,
  detectFramework,
  installedVersion,
  tokensState,
  type TokensState,
} from "../utils/project.js"

/** Everything a tool needs to know about a project before it writes anything. */
export interface ProjectInfo {
  framework: ProjectFramework
  bundler?: BundlerName
  typescript: boolean
  elements: { declared?: string; installed?: string }
  stylesheet?: string
  tokens: TokensState
  /** Component copies from before the elements, still in the project. */
  copied: string[]
}

async function copiedComponents(cwd: string): Promise<string[]> {
  const config = await getConfig(cwd).catch(() => null)
  const directory = config?.resolvedPaths.ui
  if (directory === undefined || !existsSync(directory)) return []
  const entries = await readdir(directory)
  return [
    ...new Set(
      entries
        .map((entry) => entry.replace(/\.(tsx|jsx|ts|js|vue)$/, ""))
        .filter((name) => findItem(name) !== undefined)
    ),
  ].toSorted()
}

export async function readProjectInfo(cwd: string): Promise<ProjectInfo> {
  const config = await getConfig(cwd).catch(() => null)
  const framework = await detectFramework(cwd)
  const stylesheet = config?.tailwind.css ?? detectCss(cwd)
  const css = stylesheet
    ? await readFileIfExists(path.resolve(cwd, stylesheet))
    : null
  return {
    framework,
    bundler: framework === "vue" ? detectBundler(cwd) : undefined,
    typescript: existsSync(path.resolve(cwd, "tsconfig.json")),
    elements: {
      declared: await declaredRange(cwd, ELEMENTS_PACKAGE),
      installed: await installedVersion(cwd, ELEMENTS_PACKAGE),
    },
    stylesheet: css === null ? undefined : stylesheet,
    tokens: tokensState(css ?? ""),
    copied: await copiedComponents(cwd),
  }
}

export async function info(options: {
  cwd: string
  json: boolean
}): Promise<void> {
  const cwd = resolveCwd(options.cwd)
  const project = await readProjectInfo(cwd)
  if (options.json) {
    console.log(JSON.stringify(project, null, 2))
    return
  }

  intro(highlighter.bold(`newt/ui in ${cwd}`))
  logger.info(`framework      ${project.framework}`)
  if (project.bundler) logger.info(`bundler        ${project.bundler}`)
  logger.info(`typescript     ${project.typescript}`)
  logger.info(
    `elements       ${project.elements.installed ?? project.elements.declared ?? "not installed"}`
  )
  logger.info(`stylesheet     ${project.stylesheet ?? "none found"}`)
  logger.info(`tokens         ${project.tokens}`)
  if (project.copied.length > 0) {
    logger.info(`copied         ${project.copied.join(", ")}`)
  }
  outro(
    project.copied.length > 0
      ? `Move to the elements with ${highlighter.info("newtui migrate elements --dry-run")}.`
      : project.elements.declared
        ? `Add a component with ${highlighter.info("newtui add <name>")}.`
        : `Set up with ${highlighter.info("newtui init")}.`
  )
}
