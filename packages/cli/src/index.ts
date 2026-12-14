import { spawn } from "node:child_process"
import { createRequire } from "node:module"
import path from "node:path"
import { fileURLToPath } from "node:url"

import mri from "mri"

import { add } from "./commands/add.js"
import { apply } from "./commands/apply.js"
import { diff } from "./commands/diff.js"
import { info } from "./commands/info.js"
import { init } from "./commands/init.js"
import { list } from "./commands/list.js"
import { migrate } from "./commands/migrate.js"
import { preset } from "./commands/preset.js"
import { search } from "./commands/search.js"
import { tokens } from "./commands/tokens.js"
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
  isFrameworkName,
  isPresetTemplateFlag,
  STRING_FLAGS,
  type BundlerName,
  type Flags,
  type FrameworkName,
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
  Add Discord-inspired newt/ui components to your React, Vue or Nuxt project.

  ${highlighter.bold("Usage")}
    $ newtui <command> [options]

  ${highlighter.bold("Commands")}
    init                     initialize your project and install dependencies
    add [components...]      add components to your project; @registry/item
                             installs from a third-party registry
    list                     list available components in the registry
    search [query]           search the registry by name or description
    view <components...>     print a component's source without installing it
    diff <component>         check an installed component against the registry
    tokens [components...]   add the theme names your stylesheet is missing
    info                     print what this project is and what it has installed
    mcp                      run the MCP server over stdio
    mcp init                 write the MCP config for an editor (--client)
    migrate rtl              rewrite installed components to logical properties
    migrate elements         rewrite uses of ported components to <newt-*>
                             (experimental; @newtui/elements is not published)
    apply                    apply a newt/create preset to this project
    preset decode <code>     read a preset code; also encode and css

  ${highlighter.bold("Options")}
    -c, --cwd <dir>          working directory (default: current directory)
    -r, --registry <url>     registry base url (overrides NEWT_REGISTRY_URL)
    -y, --yes                skip confirmation prompts
    -d, --defaults           use the default configuration (init)
    -f, --framework <name>   the framework to use: react or vue (init, list)
    -b, --bundler <name>     the Vue build tool: nuxt or vite (init)
        --template <name>    create the project first (init): next,
                             vite-react, vite-vue, nuxt
        --preset <code>      a newt/create code, nt1.… (init, apply)
        --css <path>         path to your global css file (init)
        --dark-selector <s>  where dark tokens go: class, data-theme, media
                             or a selector (init; default class)
        --skip-install       skip installing dependencies (init, add)
    -o, --overwrite          overwrite existing files (add)
    -a, --all                add every available component (add)
    -p, --path <path>        the path to add the component to (add)
    -t, --type <type>        filter by registry item type (list, search)
        --json               output as JSON (list, search, view, info)
        --dry-run            report what would change, write nothing
                             (migrate, tokens)
        --client <name>      the editor to configure (mcp init):
                             ${MCP_CLIENTS.join(", ")}
        --legacy             use the legacy HTML/CSS CLI (same as newtui-html)
    -h, --help               display this message
    -v, --version            display the version number

  ${highlighter.bold("Examples")}
    $ newtui init --defaults
    $ newtui add button avatar
    $ newtui list --framework vue
    $ newtui diff button
    $ newtui tokens --dry-run
    $ newtui search presence --json
    $ newtui info --json
    $ newtui mcp init --client claude
    $ newtui migrate rtl --dry-run
    $ newtui migrate elements --dry-run
    $ newtui init --template next --preset nt1.eyJ2IjoxLCJ0Ijoi…
    $ newtui apply --preset nt1.eyJ2IjoxLCJ0Ijoi…
`)
}

/** What `--framework` and `--bundler` resolved to for this run. */
interface FrameworkFlags {
  framework?: FrameworkName
  bundler?: BundlerName
}

/**
 * `--framework` used to name the Vue build tool (`nuxt`/`vite`). It now names
 * the UI framework, so those two values are forwarded to `--bundler` instead
 * of being rejected.
 */
function readFrameworkFlags(args: Flags): FrameworkFlags {
  const rawFramework = flagString(args.framework)
  const rawBundler = flagString(args.bundler)

  if (rawBundler !== undefined && !isBundlerName(rawBundler)) {
    throw new Error(
      `Unknown bundler "${rawBundler}". Expected "nuxt" or "vite".`
    )
  }

  if (rawFramework === undefined) {
    return { bundler: rawBundler }
  }
  if (isFrameworkName(rawFramework)) {
    return { framework: rawFramework, bundler: rawBundler }
  }
  if (isBundlerName(rawFramework)) {
    logger.warn(
      `--framework ${rawFramework} now means the Vue build tool; use --bundler ${rawFramework} instead.`
    )
    return { framework: "vue", bundler: rawBundler ?? rawFramework }
  }
  throw new Error(
    `Unknown framework "${rawFramework}". Expected "react" or "vue".`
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
  const registry = flagString(args.registry)
  const yes = flagBoolean(args.yes)
  const skipInstall = flagBoolean(args["skip-install"])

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
        yes,
        defaults: flagBoolean(args.defaults),
        skipInstall,
        css: flagString(args.css),
        darkSelector: flagString(args["dark-selector"]),
        framework,
        bundler,
        registry,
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
      })
      break
    case "preset":
      await preset({
        action: rest[0],
        value: rest[1],
        json: flagBoolean(args.json),
      })
      break
    case "add":
      await add({
        components: rest,
        cwd,
        registry,
        yes,
        overwrite: flagBoolean(args.overwrite),
        all: flagBoolean(args.all),
        path: flagString(args.path),
        skipInstall,
      })
      break
    case "list": {
      const { framework } = readFrameworkFlags(args)
      await list({
        cwd,
        registry,
        framework,
        type: flagString(args.type),
        json: flagBoolean(args.json),
      })
      break
    }
    case "search": {
      const { framework } = readFrameworkFlags(args)
      await search({
        query: rest[0],
        cwd,
        registry,
        framework,
        type: flagString(args.type),
        json: flagBoolean(args.json),
      })
      break
    }
    case "view": {
      const { framework } = readFrameworkFlags(args)
      await view({
        components: rest,
        cwd,
        registry,
        framework,
        json: flagBoolean(args.json),
      })
      break
    }
    case "diff":
      await diff({ component: rest[0], cwd, registry })
      break
    case "tokens":
      await tokens({
        components: rest,
        cwd,
        registry,
        dryRun: flagBoolean(args["dry-run"]),
      })
      break
    case "info":
      await info({ cwd, registry, json: flagBoolean(args.json) })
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
