import { intro, outro } from "@clack/prompts"

import { searchItems } from "../utils/catalog.js"
import { highlighter, logger } from "../utils/logger.js"

export interface ListOptions {
  /** `component`, `block` or `all`; components by default. */
  type?: string
  json: boolean
  /** Set by `search`. */
  query?: string
}

export async function list(options: ListOptions): Promise<void> {
  const query = options.query ?? ""
  const items = searchItems(
    query,
    options.type ?? (query ? "all" : "component")
  )

  if (options.json) {
    console.log(JSON.stringify(items, null, 2))
    return
  }

  intro(highlighter.bold(query ? `newt/ui — "${query}"` : "newt/ui"))
  for (const item of items) {
    logger.log(
      `${highlighter.info(item.name.padEnd(28))} ${item.title}${highlighter.dim(` — ${item.description}`)}`
    )
  }
  outro(
    items.length === 0
      ? "Nothing matched. Try a shorter query, or --type all."
      : highlighter.dim(
          `${items.length} item(s). Use one with: newtui add <name>`
        )
  )
}
