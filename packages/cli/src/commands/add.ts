import { intro, outro } from "@clack/prompts"

import {
  CATALOG,
  ELEMENTS_PACKAGE,
  TOKENS_IMPORT,
  importLines,
  requireItems,
} from "../utils/catalog.js"
import { pathExists, resolveCwd } from "../utils/fileSystem.js"
import { highlighter, logger } from "../utils/logger.js"
import { installDependencies } from "../utils/packageManager.js"
import { declaredRange } from "../utils/project.js"

export interface AddOptions {
  components: string[]
  cwd: string
  all: boolean
  skipInstall: boolean
}

/**
 * Components live in a package, so adding one is installing the package once
 * and importing the element. Nothing is copied into the project.
 */
export async function add(options: AddOptions): Promise<void> {
  if (!options.all && options.components.length === 0) {
    throw new Error(
      `Name a component, e.g. ${highlighter.info("newtui add button")}. See \`newtui list\`.`
    )
  }
  const items = options.all ? CATALOG : requireItems(options.components)
  const cwd = resolveCwd(options.cwd)
  intro(highlighter.bold("newt/ui — add"))

  if (!(await declaredRange(cwd, ELEMENTS_PACKAGE))) {
    if (options.skipInstall || !pathExists(`${cwd}/package.json`)) {
      logger.info(`Install ${highlighter.info(ELEMENTS_PACKAGE)} first.`)
    } else {
      await installDependencies(cwd, [ELEMENTS_PACKAGE])
      logger.success(`Installed ${ELEMENTS_PACKAGE}.`)
    }
  }

  const lines = options.all
    ? [`import "${TOKENS_IMPORT}"`, `import "${ELEMENTS_PACKAGE}"`]
    : importLines(items)
  logger.log(lines.join("\n"))
  outro(
    options.all
      ? "Every element is registered by that import."
      : `Markup: ${highlighter.info(`newtui view ${options.components.join(" ")}`)}`
  )
}
