import path from "node:path"

import { intro, outro } from "@clack/prompts"

import { ELEMENTS_PACKAGE, TOKENS_IMPORT } from "../utils/catalog.js"
import {
  readFileIfExists,
  resolveCwd,
  writeFileAt,
} from "../utils/fileSystem.js"
import { highlighter, logger } from "../utils/logger.js"
import {
  PROJECT_FRAMEWORKS,
  isProjectFramework,
  type BundlerName,
  type ProjectFramework,
} from "../utils/options.js"
import { installDependencies } from "../utils/packageManager.js"
import {
  decodePreset,
  presetToCss,
  templateFor,
  type Preset,
  type PresetTemplate,
} from "../utils/preset.js"
import {
  detectBundler,
  detectCss,
  detectFramework,
  tokensState,
  withTokensImport,
} from "../utils/project.js"
import { promptSelect, promptText } from "../utils/prompts.js"
import { scaffoldTemplate, templateDefaults } from "../utils/templates.js"
import { updatePresetCss } from "../utils/updaters/update-preset.js"

export interface InitOptions {
  cwd: string
  yes: boolean
  defaults: boolean
  skipInstall: boolean
  css?: string
  framework?: ProjectFramework
  bundler?: BundlerName
  /** Scaffold the project with that framework's own creator first. */
  template?: PresetTemplate
  /** A `nt1.…` code from newt/create, written after the tokens. */
  preset?: string
  /** For legacy stylesheets that still hold the token values. */
  darkSelector?: string
}

export async function init(options: InitOptions): Promise<void> {
  const cwd = resolveCwd(options.cwd)
  intro(highlighter.bold("newt/ui — init"))

  /* decoded first: a typo should fail before a creator writes a project */
  const preset = options.preset ? decodePreset(options.preset) : undefined

  let { framework, bundler } = options
  if (options.template) {
    await scaffoldTemplate(options.template, cwd)
    const defaults = templateDefaults(options.template)
    framework ??= defaults.framework
    bundler ??= defaults.bundler
  } else if (preset !== undefined && templateFor(preset) !== undefined) {
    logger.info(
      `This preset targets ${preset.t}. Pass --template ${preset.t} to have init create the project too.`
    )
  }
  framework ??= await detectFramework(cwd)

  let css = options.css ?? detectCss(cwd)
  if (!(options.yes || options.defaults)) {
    const chosen = await promptSelect(
      `Which ${highlighter.info("framework")} are you using?`,
      PROJECT_FRAMEWORKS.map((value) => ({ value, label: value })),
      framework
    )
    if (isProjectFramework(chosen)) framework = chosen
    css =
      (await promptText(
        `Your global stylesheet (${highlighter.dim("empty to import the tokens from code")})`,
        css ?? ""
      )) || undefined
  }
  if (framework === "vue") bundler ??= detectBundler(cwd)

  if (css === undefined) {
    logger.info(
      `No stylesheet found. Import the tokens from your entry module: ${highlighter.info(`import "${TOKENS_IMPORT}"`)}`
    )
    if (preset)
      logger.log(`Add this after it:\n${presetToCss(preset, asElements)}`)
  } else {
    await writeStylesheet(cwd, css, preset, options.darkSelector)
  }

  await install(cwd, framework, bundler, options.skipInstall)
  logger.log(nextSteps(framework, bundler))
  outro(
    `Done. See a component's markup with ${highlighter.info("newtui view button")}.`
  )
}

/** The preset layout that overrides `tokens.css`: dark by default. */
const asElements = { layout: "tokens" } as const

async function writeStylesheet(
  cwd: string,
  css: string,
  preset: Preset | undefined,
  darkSelector: string | undefined
): Promise<void> {
  const file = path.resolve(cwd, css)
  const existing = (await readFileIfExists(file)) ?? ""
  const state = tokensState(existing)
  if (state === "imported") {
    logger.info(`${css} already imports the tokens, skipped.`)
  } else if (state === "copied") {
    logger.warn(
      `${css} holds its own copy of the --newt-* tokens, so nothing was added. To follow the package instead, delete that block and run init again.`
    )
  } else {
    await writeFileAt(file, withTokensImport(existing))
    logger.success(`Imported the design tokens in ${highlighter.info(css)}.`)
  }
  if (preset) {
    const kind = await updatePresetCss(
      file,
      preset,
      darkSelector,
      state === "copied" ? "installed" : "tokens"
    )
    logger.success(
      `${kind === "replaced" ? "Replaced" : "Added"} the preset block in ${css}.`
    )
  }
}

/** Types only, for editor completion; plain HTML needs none. */
const TYPES = {
  react: "@newtui/react-types",
  vue: "@newtui/vue-types",
  svelte: "@newtui/svelte-types",
  html: undefined,
} satisfies Record<ProjectFramework, string | undefined>

async function install(
  cwd: string,
  framework: ProjectFramework,
  bundler: BundlerName | undefined,
  skip: boolean
): Promise<void> {
  const runtime = [
    ELEMENTS_PACKAGE,
    ...(bundler === "nuxt" ? ["@newtui/nuxt"] : []),
  ]
  const types = TYPES[framework]
  const development =
    types !== undefined &&
    (await readFileIfExists(path.resolve(cwd, "tsconfig.json"))) !== null
      ? [types]
      : []
  if (skip) {
    logger.info(`Install: ${[...runtime, ...development].join(" ")}`)
    return
  }
  await installDependencies(cwd, runtime)
  await installDependencies(cwd, development, { dev: true })
  logger.success(`Installed ${[...runtime, ...development].join(", ")}.`)
}

function nextSteps(
  framework: ProjectFramework,
  bundler: BundlerName | undefined
): string {
  const register = `import "${ELEMENTS_PACKAGE}" // or one entry, such as "${ELEMENTS_PACKAGE}/button"`
  switch (framework) {
    case "react":
      return `Next steps (React)
  ${register}
  Import it from a client module: the elements need the DOM.
  Types: import "@newtui/react-types" in a .d.ts file.`
    case "vue":
      return bundler === "nuxt"
        ? `Next steps (Nuxt)
  In nuxt.config.ts: modules: ["@newtui/nuxt"]`
        : `Next steps (Vue)
  ${register}
  In vite.config.ts:
    vue({ template: { compilerOptions: { isCustomElement: (tag) => tag.startsWith("newt-") } } })
  Types: import "@newtui/vue-types" in a .d.ts file.`
    case "svelte":
      return `Next steps (Svelte)
  ${register}
  Types: import "@newtui/svelte-types" in a .d.ts file.`
    default:
      return `Next steps
  ${register}
  Then write the tags: <newt-button>Save</newt-button>`
  }
}
