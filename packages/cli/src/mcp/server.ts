import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js"
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js"
import { z } from "zod"

import { readProjectInfo, type ProjectInfo } from "../commands/info.js"
import {
  requireItems,
  searchItems,
  type CatalogItem,
} from "../utils/catalog.js"
import { readDesignTokens } from "../utils/tokens.js"

/*
 * An MCP server over the same catalog the CLI answers from. The tool names
 * match shadcn's, so an agent that already knows how to shop in one registry
 * needs no new vocabulary; `get_design_tokens` is the addition, because a
 * Discord-inspired system is a token system first.
 *
 * Everything here is read-only. Installing is `get_add_command_for_items`
 * followed by the human — or the agent's shell — running it, which keeps the
 * write out of a tool call nobody reviewed.
 */

/*
 * The answer shape. Its return type is inferred rather than declared: the
 * SDK's own result type is wider than what this produces, and restating a
 * narrower one here makes every handler fail to assign.
 */
function text(message: string) {
  return { content: [{ type: "text" as const, text: message }] }
}

/* Data goes through `text` as pretty-printed JSON, which agents parse. */
type ToolPayload =
  | ProjectInfo
  | CatalogItem[]
  | { count: number; items: ItemSummary[] }
  | { query: string; count: number; items: ItemSummary[] }
  | { theme: string; tokens: { name: string; value: string }[] }

function asJson(value: ToolPayload): string {
  return JSON.stringify(value, null, 2)
}

/** A catalog entry trimmed to what an agent choosing a component needs. */
interface ItemSummary {
  name: string
  type: string
  title: string
  description: string
  tags: string[]
}

function summarise(item: CatalogItem): ItemSummary {
  return {
    name: item.name,
    type: item.type,
    title: item.title,
    description: item.description,
    tags: item.elements.map((element) => element.tag),
  }
}

const AUDIT_CHECKLIST = `newt/ui review checklist

1. Tokens, not literals. Every colour, radius, shadow, font and duration is a
   --newt-* custom property. A hex, rgb() or oklch() literal where a token
   exists is a defect.
2. No motion. The library ships no transitions, animations or keyframes; state
   is carried by colour, border and shape. Anything added must sit behind
   prefers-reduced-motion.
3. Elements are styled from outside: override a token, or use ::part().
   Do not copy an element's source into the project.
4. .newt-root is on the element wrapping the application, so the font stack and
   base colour are set once.
5. Every icon-only control has an aria-label. Every interactive element is
   reachable with Tab and keeps its :focus-visible ring.
6. Presence and status are never colour alone: a role, an aria-label or text
   states them too.
7. Composition over invention. If something is missing, compose the parts that
   exist rather than writing a new component in the library's style.
8. No Discord logo, wordmark or asset, and copy says "Discord-inspired".`

export function createServer(cwd: string): McpServer {
  const server = new McpServer({ name: "newtui", version: "3.0.0" })

  server.registerTool(
    "get_project_registries",
    {
      title: "Get the project's setup",
      description:
        "How this project uses newt/ui: framework, whether @newtui/elements is installed, where the design tokens come from, and any component copies left from before the elements.",
      inputSchema: {},
    },
    async () => text(asJson(await readProjectInfo(cwd)))
  )

  server.registerTool(
    "list_items_in_registries",
    {
      title: "List components",
      description:
        "Every component and block, with its title, description and tags. Use this before naming one: if it is not here, it does not exist.",
      inputSchema: {
        type: z
          .enum(["component", "block"])
          .optional()
          .describe("Defaults to both."),
      },
    },
    async ({ type }) => {
      const items = searchItems("", type).map(summarise)
      return text(asJson({ count: items.length, items }))
    }
  )

  server.registerTool(
    "search_items_in_registries",
    {
      title: "Search components",
      description:
        "Find items whose name, title or description contains the query. Prefer this over guessing a component name.",
      inputSchema: {
        query: z
          .string()
          .describe("What to look for, e.g. 'presence' or 'chat'."),
      },
    },
    async ({ query }) => {
      const items = searchItems(query).map(summarise)
      return text(asJson({ query, count: items.length, items }))
    }
  )

  server.registerTool(
    "view_items_in_registries",
    {
      title: "View components",
      description:
        "The elements of one or more items, with their attributes, events, slots and CSS parts, and the example markup. Read this rather than recalling an API.",
      inputSchema: {
        names: z.array(z.string()).describe("Item names, e.g. ['button']."),
      },
    },
    async ({ names }) => text(asJson(requireItems(names)))
  )

  server.registerTool(
    "get_item_examples_from_registries",
    {
      title: "Get a component's example",
      description:
        "The example markup for a component, which is what the documentation renders.",
      inputSchema: {
        name: z.string().describe("The component, e.g. 'select-menu'."),
      },
    },
    async ({ name }) =>
      text(
        requireItems([name])
          .map((item) => item.example)
          .join("\n")
      )
  )

  server.registerTool(
    "get_add_command_for_items",
    {
      title: "Get the install command",
      description:
        "The command that installs the package if needed and prints the imports for these items, using the project's package manager.",
      inputSchema: {
        names: z.array(z.string()).describe("Item names to use."),
      },
    },
    async ({ names }) => {
      requireItems(names)
      const { detect } = await import("package-manager-detector/detect")
      const detected = await detect({ cwd })
      const runner =
        detected?.name === "pnpm"
          ? "pnpm dlx"
          : detected?.name === "yarn"
            ? "yarn dlx"
            : detected?.name === "bun"
              ? "bunx"
              : "npx"
      return text(`${runner} newtui@latest add ${names.join(" ")}`)
    }
  )

  server.registerTool(
    "get_audit_checklist",
    {
      title: "Get the review checklist",
      description:
        "The rules a change built with newt/ui is reviewed against. Run through it before reporting work as finished.",
      inputSchema: {},
    },
    // eslint-disable-next-line @typescript-eslint/require-await -- the SDK's
    // handler signature is async; the checklist is a constant.
    async () => text(AUDIT_CHECKLIST)
  )

  server.registerTool(
    "get_design_tokens",
    {
      title: "Get the design tokens",
      description:
        "Every --newt-* token and its value. These are the only colours, radii, shadows and durations a newt/ui interface may use.",
      inputSchema: {
        theme: z
          .enum(["dark", "light"])
          .optional()
          .describe("Which palette. Defaults to dark, the library's default."),
      },
    },
    async ({ theme }) => {
      const { dark, light } = await readDesignTokens()
      const values = theme === "light" ? { ...dark, ...light } : dark
      return text(
        asJson({
          theme: theme ?? "dark",
          tokens: Object.entries(values).map(([name, value]) => ({
            name: `--${name}`,
            value,
          })),
        })
      )
    }
  )

  server.registerPrompt(
    "install-component",
    {
      title: "Install a newt/ui component",
      description:
        "Check the catalog for a component, read its API, and use it correctly.",
      argsSchema: { name: z.string() },
    },
    ({ name }) => ({
      messages: [
        {
          role: "user" as const,
          content: {
            type: "text" as const,
            text: `Install the newt/ui component "${name}" in this project. First call search_items_in_registries to confirm the name exists, then view_items_in_registries to read its API, then get_add_command_for_items and run that command. Import the element; do not write the component by hand.`,
          },
        },
      ],
    })
  )

  server.registerPrompt(
    "build-with-newt",
    {
      title: "Build an interface with newt/ui",
      description:
        "Compose an interface from the newt/ui elements, staying inside the token system.",
      argsSchema: { description: z.string() },
    },
    ({ description }) => ({
      messages: [
        {
          role: "user" as const,
          content: {
            type: "text" as const,
            text: `Build this with newt/ui: ${description}\n\nStart by calling get_project_registries and list_items_in_registries. Compose only components that exist; if one is missing, say which and stop. Take every colour, radius, shadow and duration from get_design_tokens — never a literal. Finish by checking your work against get_audit_checklist.`,
          },
        },
      ],
    })
  )

  return server
}

/** Serve over stdio, which is how every MCP client launches a local server. */
export async function startServer(cwd: string): Promise<void> {
  const server = createServer(cwd)
  await server.connect(new StdioServerTransport())
}
