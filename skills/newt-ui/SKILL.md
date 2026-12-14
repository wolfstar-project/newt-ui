---
name: newt-ui
description: Use when building or reviewing a Discord-inspired interface with newt/ui custom elements in any framework — setting up the package, composing elements, styling through --newt-* tokens, RTL, forms, and the trademark rules that apply to every example.
allowed-tools: Bash(npx newtui@latest *)
---

# newt/ui

Custom elements for Discord-inspired interfaces, from the `@newtui/elements`
package, on one `--newt-*` design token layer. The same `<newt-*>` tags work in
React, Vue, Svelte, Astro and plain HTML.

## This project

Run this before writing any UI, and work from what it says rather than from the
file tree:

!`npx newtui@latest info --json`

It reports the framework, whether the package is installed, where the tokens
come from, and any component copies left from the earlier copy-paste releases.
If nothing is installed, run `npx newtui@latest init`, or say so and stop.

## Principles

1. **The vocabulary is closed.** If `newtui search` does not print a name, it
   does not exist; use the closest real one or say what is missing.
2. **Tokens, never literals.** Every colour, radius, shadow, font and duration
   is a `--newt-*` custom property. See `rules/tokens.md`.
3. **Compose, do not invent.** A missing piece is composed from the elements
   that exist, or it is an issue. See `rules/composition.md`.
4. **Read the API, do not recall it.** `newtui view <name>` lists attributes,
   events, slots and parts.
5. **No Discord assets, ever.** See `rules/trademark.md`.

## Discovery

```bash
npx newtui@latest search presence        # find by name, title or description
npx newtui@latest view status-indicator  # markup and API
npx newtui@latest add status-indicator   # install if needed, print the imports
```

For rendered Markdown from a CMS use `<newt-typeset>`. A chat message written in
chat markdown (mentions, timestamps, spoilers) goes through `<newt-markdown>`.

If the editor has the MCP server configured (`npx newtui@latest mcp init
--client claude`), prefer its tools over the shell. See `mcp.md`.

## More

- `cli.md` — every command and flag.
- `customization.md` — theming, the light palette, and what to override.
- `mcp.md` — the MCP tools and when to reach for each.
- `rules/tokens.md`, `rules/composition.md`, `rules/accessibility.md`,
  `rules/trademark.md` — the four rules, each with incorrect and correct pairs.

Full documentation, in a form you can read whole:
<https://newtui.dev/llms.txt>. Every page has a markdown twin at its own URL
plus `.md`.

## Before you report finished

Check that every `<newt-*>` tag you wrote is one `newtui view` lists and that
its entry is imported. Then walk the checklist in `rules/`, or ask the MCP
server for `get_audit_checklist`.
