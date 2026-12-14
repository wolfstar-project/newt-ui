# The newtui CLI

| Command                        | What it does                                                |
| ------------------------------ | ----------------------------------------------------------- |
| `newtui init`                  | Installs `@newtui/elements` and imports the tokens.         |
| `newtui add <names...>`        | Installs the package if missing and prints the imports.     |
| `newtui list`                  | Lists the components.                                       |
| `newtui search [query]`        | Filters them by name, title or description.                 |
| `newtui view <names...>`       | Prints example markup, attributes, events, slots and parts. |
| `newtui info`                  | What this project is and what is installed.                 |
| `newtui migrate elements`      | Moves uses of copied React or Vue components to elements.   |
| `newtui mcp`                   | Runs the MCP server over stdio.                             |
| `newtui mcp init --client <c>` | Writes the MCP config for an editor.                        |
| `newtui apply --preset <code>` | Applies a newt/create preset.                               |
| `newtui preset decode <code>`  | Reads a preset code; `encode` and `css` go the other ways.  |

Flags worth knowing:

- `--json` on `list`, `search`, `view` and `info` — machine-readable output.
- `--skip-install` on `init` and `add` — leave the package manager alone.
- `--dry-run` on `migrate` and `apply` — write nothing. Run it first.
- `--template <next|vite-react|vite-vue|nuxt>` on `init` — creates the project
  with that framework's own creator first.
- `--legacy` — the plain HTML/CSS CLI, which copies BEM stylesheets instead.

Do not run `init` or `migrate` without `--dry-run` in a project you did not set
up without asking: each edits files somebody owns.
