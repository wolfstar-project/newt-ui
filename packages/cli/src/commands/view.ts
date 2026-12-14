import { intro, outro } from "@clack/prompts"

import { importLines, requireItems } from "../utils/catalog.js"
import { highlighter, logger } from "../utils/logger.js"

export interface ViewOptions {
  components: string[]
  json: boolean
}

/** A component's imports, example markup and element API. */
export async function view(options: ViewOptions): Promise<void> {
  if (options.components.length === 0) {
    throw new Error("Name at least one component: `newtui view button`.")
  }
  const items = requireItems(options.components)

  if (options.json) {
    console.log(JSON.stringify(items, null, 2))
    return
  }

  intro(highlighter.bold("newt/ui"))
  for (const item of items) {
    logger.info(`${highlighter.bold(item.title)}\n${item.description}`)
    console.log(importLines([item]).join("\n"))
    logger.break()
    console.log(item.example)
    logger.break()
    for (const element of item.elements) {
      logger.info(highlighter.info(`<${element.tag}>`))
      const facts = [
        [
          "attributes",
          element.attributes.map(({ name, type }) => `${name}: ${type}`),
        ],
        ["events", element.events],
        ["slots", element.slots.map((slot) => slot || "(default)")],
        ["parts", element.parts],
      ] as const
      for (const [label, values] of facts) {
        if (values.length > 0)
          logger.log(`${label.padEnd(12)}${values.join(", ")}`)
      }
    }
  }
  outro(
    `Use with ${highlighter.info(`newtui add ${options.components.join(" ")}`)}.`
  )
}
