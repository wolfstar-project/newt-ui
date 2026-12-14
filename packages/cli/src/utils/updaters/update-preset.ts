import { readFileIfExists, writeFileAt } from "../fileSystem.js"
import {
  PRESET_END_MARKER,
  PRESET_MARKER,
  presetToCss,
  type Preset,
  type PresetLayout,
} from "../preset.js"

export type PresetWrite = "added" | "replaced"

const DARK_SELECTORS = new Map([
  ["class", ".dark"],
  ["data-theme", '[data-theme="dark"]'],
  ["media", "@media (prefers-color-scheme: dark)"],
])

/**
 * The selector a `components.json` or `--dark-selector` value means: one of the
 * three names, or a literal selector. Only copied token blocks need it.
 */
export function resolveDarkSelector(value: string | undefined): string {
  const chosen = value?.trim() || "class"
  return DARK_SELECTORS.get(chosen) ?? chosen
}

/** Everything between the two preset comments, including them. */
const PRESET_BLOCK =
  /\/\* newt\/ui preset[\s\S]*?\/\* end newt\/ui preset \*\/\n?/

export function withPreset(
  existing: string,
  preset: Preset,
  darkSelector?: string,
  layout: PresetLayout = "installed"
): string {
  const block = presetToCss(preset, {
    darkSelector: resolveDarkSelector(darkSelector),
    layout,
  })
  if (
    existing.includes(PRESET_MARKER) &&
    existing.includes(PRESET_END_MARKER)
  ) {
    return existing.replace(PRESET_BLOCK, block)
  }
  return `${existing.replace(/\s*$/, "\n")}\n${block}`
}

export function presetWriteKind(existing: string): PresetWrite {
  return existing.includes(PRESET_MARKER) &&
    existing.includes(PRESET_END_MARKER)
    ? "replaced"
    : "added"
}

/**
 * Write the preset overrides into the global stylesheet, after the tokens. A stylesheet that already carries a preset has that one swapped out
 * rather than a second one appended: two blocks would both apply, and the
 * winner would be whichever came last rather than whichever was chosen.
 */
export async function updatePresetCss(
  cssPath: string,
  preset: Preset,
  darkSelector?: string,
  layout?: PresetLayout
): Promise<PresetWrite> {
  const existing = (await readFileIfExists(cssPath)) ?? ""
  const kind = presetWriteKind(existing)
  await writeFileAt(cssPath, withPreset(existing, preset, darkSelector, layout))
  return kind
}
