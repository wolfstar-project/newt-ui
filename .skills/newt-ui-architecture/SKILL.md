---
name: newt-ui-architecture
description: Use when adding features, moving code, or changing dependencies across newt/ui apps, packages, and templates.
---

# newt/ui architecture

Every component exists as a plain HTML/CSS reference and as a custom element
built on it. The dependency direction is one-way: the reference feeds the
elements, the elements feed the types, the docs, the CLI and the Nuxt module,
and nothing flows back.

## Package ownership

- `packages/cli`: the `newtui` CLI, **and** `registry/html/`, the canonical
  HTML/CSS/JS source of every component plus `tokens.css`. The legacy
  `newtui-html` bin (`cli/index.js`) copies straight out of that directory.
  This package owns the design tokens; nothing else may redefine a value.
- `packages/elements`: `@newtui/elements`, the custom elements (Lit, shadow
  DOM). Owns `custom-elements.json`, generated from the sources.
- `packages/{react,vue,svelte}-types`: generated from that manifest.
- `packages/module`: `@newtui/nuxt`, registers the elements, loads the tokens
  and, on request, themes Nuxt UI.
- `packages/mcp`: `@newtui/mcp`, a read-only MCP server over the published
  documentation (`llms.txt`, `llms-full.txt`, the `.md` page twins). It talks
  HTTP to the docs site only — it never imports `apps/docs`.
- `apps/docs`: the documentation site, on Blume: content under `content/`,
  demos under `demos/`, component metadata under `meta/`, the site in
  `blume.config.ts`, the MDX tags and layout slots in `components.ts`, the
  non-document routes in `pages/`, and the token bridge in `theme.css`. Read
  the docs site section of `AGENTS.md` before touching any of them.
- `templates/*`: starter apps on the published packages; nothing imports them.
- `skills/newt-ui`: the skill published to consumers. It documents the CLI, the
  token rules and the trademark terms for somebody else's agent; the `.skills/*`
  set is for agents working inside this repository. Keep the two in step when a
  command or a rule changes.
- `tooling/oxc`: the shared oxlint/oxfmt configuration. `scripts/`: cross-
  workspace generation.

## Rules

- A component's visual truth is `packages/cli/registry/html/components/`. The
  elements import those stylesheets; when an element disagrees, the HTML is
  right.
- Never hardcode a colour, radius, font, shadow, or duration that already
  exists as a `--newt-*` token. If a value is missing, add the token first.
- `custom-elements.json`, the three types packages and
  `packages/cli/src/catalog.json` are **generated**. Edit the sources and rerun
  `pnpm --filter @newtui/elements gen` or `node scripts/gen-catalog.mjs`.
- Lit is the only runtime dependency of `@newtui/elements`.
- Everything Nuxt (`packages/module`, `templates/nuxt-template`) is on Nuxt 4,
  and `@nuxt/schema` is pinned in `pnpm-workspace.yaml` because two instances
  make `defineNuxtConfig` type-check as not callable.
- The docs chrome is Blume's. Prefer a `components.ts` slot override or a
  `--blume-*` mapping in `theme.css` over `blume eject`; the hidden runtime
  under `apps/docs/.blume/` is generated and never edited.

## Workflow

1. Read `AGENTS.md`, then the skill for the area you are touching
   (`newt-ui-cli`, `newt-ui-components`).
2. Identify the narrowest package that owns the behaviour.
3. Check the import direction before adding a dependency.
4. Regenerate whatever is generated; never hand-edit the output.
5. Run `pnpm format`, `pnpm lint`, `pnpm knip`, `pnpm typecheck`, `pnpm build`.
6. Add a changeset when a published package (`packages/*`) changed.
