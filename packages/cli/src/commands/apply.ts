import path from "node:path"

import { intro, outro } from "@clack/prompts"

import { readFileIfExists, resolveCwd } from "../utils/fileSystem.js"
import { getRawConfig } from "../utils/get-config.js"
import { highlighter, logger } from "../utils/logger.js"
import { decodePreset, presetToCss } from "../utils/preset.js"
import { detectCss, tokensState } from "../utils/project.js"
import {
  presetWriteKind,
  updatePresetCss,
} from "../utils/updaters/update-preset.js"

export interface ApplyOptions {
  cwd: string
  /** A `nt1.…` code from newt/create. */
  preset?: string
  dryRun: boolean
  css?: string
  darkSelector?: string
}

/**
 * The second half of `init --preset`, on its own: a project that is already
 * set up gets a new brand hue, radius scale, font stack, mode or direction
 * without anything else being rewritten.
 */
export async function apply(options: ApplyOptions): Promise<void> {
  if (!options.preset) {
    throw new Error(
      `Please pass a preset code, e.g. ${highlighter.info("newtui apply --preset nt1.…")}.`
    )
  }

  const preset = decodePreset(options.preset)
  const cwd = resolveCwd(options.cwd)
  /* a components.json from an earlier release still names the stylesheet */
  const config = await getRawConfig(cwd).catch(() => null)
  const css = options.css ?? config?.tailwind.css ?? detectCss(cwd)
  const file = css === undefined ? undefined : path.resolve(cwd, css)
  const existing = (file && (await readFileIfExists(file))) || ""
  const state = tokensState(existing)
  /* copied token blocks are light in `:root`; `tokens.css` is dark there */
  const layout = state === "copied" ? "installed" : "tokens"

  if (options.dryRun) {
    console.log(presetToCss(preset, { layout }))
    return
  }
  if (file === undefined || css === undefined) {
    throw new Error(
      `No global stylesheet found. Pass ${highlighter.info("--css <path>")}.`
    )
  }

  intro(highlighter.bold("newt/ui — apply"))
  if (state === "missing") {
    logger.warn(
      `${css} does not import the newt tokens; the preset overrides them, so run \`newtui init\` first.`
    )
  }
  const kind = presetWriteKind(existing)
  await updatePresetCss(
    file,
    preset,
    options.darkSelector ?? config?.tailwind.darkSelector,
    layout
  )
  outro(
    `${kind === "replaced" ? "Replaced" : "Added"} the preset block in ${highlighter.info(css)}.`
  )
}
