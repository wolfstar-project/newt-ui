import { spawn } from "node:child_process"
import { createRequire } from "node:module"
import path from "node:path"
import { fileURLToPath } from "node:url"

import mri from "mri"

import { add } from "./commands/add.js"
import { apply } from "./commands/apply.js"
import { info } from "./commands/info.js"
import { init } from "./commands/init.js"
import { list } from "./commands/list.js"
import { migrate } from "./commands/migrate.js"
import { preset } from "./commands/preset.js"
import { view } from "./commands/view.js"
import { MCP_CLIENTS, mcpInit } from "./mcp/init.js"
import { handleError, highlighter, logger } from "./utils/logger.js"
import {
  BOOLEAN_FLAGS,
  FLAG_ALIASES,
  flagBoolean,
  flagString,
  isBundlerName,
  isCommandName,
  isPresetTemplateFlag,
  isProjectFramework,
  STRING_FLAGS,
  type BundlerName,
  type Flags,
  type ProjectFramework,
} from "./utils/options.js"

process.on("SIGINT", () => process.exit(0))
process.on("SIGTERM", () => process.exit(0))

interface PackageJson {
  name: string
  version: string
}

function getPackageInfo(): PackageJson {
  const require = createRequire(import.meta.url)
  const here = path.dirname(fileURLToPath(import.meta.url))
  for (const candidate of ["../package.json", "../../package.json"]) {
    try {
      // SAFETY: this always resolves to the CLI's own package.json (one of the two
      // relative candidates above), whose `name`/`version` fields we author and
      // control ourselves.
      // oxlint-disable-next-line typescript/no-unsafe-type-assertion
      return require(path.resolve(here, candidate)) as PackageJson
    } catch {
      // try next
    }
  }
  return { name: "newtui", version: "0.0.0" }
}

/**
 * `newtui --legacy <args>` delegates to the HTML/CSS CLI (cli/index.js),
 * which is also exposed as the `newtui-html` bin.
 */
function runLegacy(args: string[]): void {
  const here = path.dirname(fileURLToPath(import.meta.url))
  const legacyCandidates = [
    path.resolve(here, "../cli/index.js"),
    path.resolve(here, "../../cli/index.js"),
  ]
  const legacy = legacyCandidates.find((candidate) => {
    try {
      createRequire(import.meta.url).resolve(candidate)
      return true
    } catch {
      return false
    }
  })
  if (!legacy) {
    console.error("Legacy HTML/CSS CLI (cli/index.js) not found in package.")
    process.exit(1)
  }
  const child = spawn(process.execPath, [legacy, ...args], { stdio: "inherit" })
  child.on("exit", (code) => process.exit(code ?? 0))
}

function printHelp(): void {
  const { version } = getPackageInfo()
  console.log(`
  ${highlighter.bold("newtui")} ${highlighter.dim(`v${version}`)}
  Set up Discord-inspired newt/ui custom elements in any project.

  ${highlighter.bold("Usage")}
    $ newtui <command> [options]

  ${highlighter.bold("Commands")}
    init                     install @newtui/elements and import the tokens
    add [components...]      print the imports for components, installing the
                             package if it is missing
    list                     list the components
    search [query]           search them by name or description
    view <components...>     print a component's example markup and API
    info                     print how this project is set up
    migrate elements         rewrite uses of copied React or Vue components
                             to <newt-*> elements
    migrate rtl              rewrite copied components to logical properties
    apply                    apply a newt/create preset to this project
    preset decode <code>     read a preset code; also encode and css
    mcp                      run the MCP server over stdio
    mcp init                 write the MCP config for an editor (--client)

  ${highlighter.bold("Options")}
    -c, --cwd <dir>          working directory (default: current directory)
    -y, --yes                skip prompts (init)
    -d, --defaults           the same as --yes
    -f, --framework <name>   react, vue, svelte or html (init)
    -b, --bundler <name>     the Vue build tool: nuxt or vite (init)
        --template <name>    create the project first (init): next,
                             vite-react, vite-vue, nuxt
        --preset <code>      a newt/create code, nt1.… (init, apply)
        --css <path>         your global stylesheet (init, apply)
        --skip-install       do not run the package manager (init, add)
    -a, --all                every component (add)
    -t, --type <type>        component, block or all (list, search)
        --json               output as JSON (list, search, view, info)
        --dry-run            write nothing (migrate, apply)
        --client <name>      the editor to configure (mcp init):
                             ${MCP_CLIENTS.join(", ")}
        --legacy             copy plain HTML and CSS (same as newtui-html)
    -h, --help               display this message
    -v, --version            display the version number

  ${highlighter.bold("Examples")}
    $ newtui init --yes
    $ newtui add button avatar
    $ newtui view modal
    $ newtui search presence --json
    $ newtui migrate elements --dry-run
    $ newtui mcp init --client claude
`)
}

/** What `--framework` and `--bundler` resolved to for this run. */
interface FrameworkFlags {
  framework?: ProjectFramework
  bundler?: BundlerName
}

/** `--framework nuxt|vite` once named the Vue build tool; it still works. */
function readFrameworkFlags(args: Flags): FrameworkFlags {
  const rawFramework = flagString(args.framework)
  const rawBundler = flagString(args.bundler)

  if (rawBundler !== undefined && !isBundlerName(rawBundler)) {
    throw new Error(
      `Unknown bundler "${rawBundler}". Expected "nuxt" or "vite".`
    )
  }
  if (rawFramework === undefined) return { bundler: rawBundler }
  if (isProjectFramework(rawFramework)) {
    return { framework: rawFramework, bundler: rawBundler }
  }
  if (isBundlerName(rawFramework)) {
    logger.warn(
      `--framework ${rawFramework} now means the Vue build tool; use --bundler ${rawFramework} instead.`
    )
    return { framework: "vue", bundler: rawBundler ?? rawFramework }
  }
  throw new Error(
    `Unknown framework "${rawFramework}". Expected react, vue, svelte or html.`
  )
}

async function main(): Promise<void> {
  const argv = process.argv.slice(2)
  const legacyIndex = argv.indexOf("--legacy")
  if (legacyIndex !== -1) {
    runLegacy(argv.filter((_, index) => index !== legacyIndex))
    return
  }

  const args = mri<Flags>(argv, {
    alias: { ...FLAG_ALIASES },
    boolean: [...BOOLEAN_FLAGS],
    string: [...STRING_FLAGS],
  })
  const [command, ...rest] = args._

  if (flagBoolean(args.version)) {
    console.log(getPackageInfo().version)
    return
  }
  if (!command || flagBoolean(args.help)) {
    printHelp()
    return
  }
  if (!isCommandName(command)) {
    logger.error(`Unknown command "${command}".`)
    printHelp()
    process.exit(1)
  }

  const cwd = flagString(args.cwd) ?? process.cwd()
  const skipInstall = flagBoolean(args["skip-install"])
  const json = flagBoolean(args.json)

  switch (command) {
    case "init": {
      const { framework, bundler } = readFrameworkFlags(args)
      const template = flagString(args.template)
      if (template !== undefined && !isPresetTemplateFlag(template)) {
        logger.error(
          `Unknown template "${template}". Expected next, vite-react, vite-vue or nuxt — every other framework is created with its own tool, and init runs inside the result.`
        )
        process.exit(1)
      }
      await init({
        cwd,
        yes: flagBoolean(args.yes),
        defaults: flagBoolean(args.defaults),
        skipInstall,
        css: flagString(args.css),
        darkSelector: flagString(args["dark-selector"]),
        framework,
        bundler,
        template,
        preset: flagString(args.preset),
      })
      break
    }
    case "apply":
      await apply({
        cwd,
        preset: flagString(args.preset),
        dryRun: flagBoolean(args["dry-run"]),
        css: flagString(args.css),
        darkSelector: flagString(args["dark-selector"]),
      })
      break
    case "preset":
      await preset({ action: rest[0], value: rest[1], json })
      break
    case "add":
      await add({
        components: rest,
        cwd,
        all: flagBoolean(args.all),
        skipInstall,
      })
      break
    case "list":
      await list({ type: flagString(args.type), json })
      break
    case "search":
      await list({ query: rest[0], type: flagString(args.type), json })
      break
    case "view":
      await view({ components: rest, json })
      break
    case "info":
      await info({ cwd, json })
      break
    case "migrate":
      await migrate({
        migration: rest[0] ?? "",
        cwd,
        dryRun: flagBoolean(args["dry-run"]),
      })
      break
    case "mcp": {
      if (rest[0] === "init") {
        await mcpInit({ client: flagString(args.client) ?? "", cwd })
        break
      }
      if (rest.length > 0) {
        logger.error(
          `Unknown \`mcp\` subcommand "${rest[0]}". Expected \`init\`, or no subcommand to run the server.`
        )
        process.exit(1)
      }
      // The server owns stdout from here: it is the transport.
      const { startServer } = await import("./mcp/server.js")
      await startServer(cwd)
      break
    }
  }
}

main().catch(handleError)
