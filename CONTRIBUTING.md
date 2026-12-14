# Contributing to newt/ui

Thanks for your interest in contributing. Please read this guide before
opening a pull request.

## Repository structure

```
apps
└── docs           # Documentation site (Blume)
packages
├── elements       # `@newtui/elements`, the custom elements
├── *-types        # Generated prop types (React, Vue, Svelte)
├── cli            # `newtui` CLI + HTML/CSS reference
├── module         # Nuxt module
└── mcp            # MCP server for the documentation
templates
├── next-template
└── nuxt-template
```

| Path                         | Description                                  |
| ---------------------------- | -------------------------------------------- |
| `packages/elements/src`      | The elements                                 |
| `packages/cli/registry/html` | HTML/CSS visual reference and `tokens.css`   |
| `packages/cli/src`           | The published CLI                            |
| `apps/docs/content/docs`     | Documentation (MDX)                          |
| `apps/docs/demos`            | One HTML example per component and block     |
| `apps/docs/meta`             | Title, description and category of each page |

## Development

```bash
pnpm install
pnpm dev
pnpm --filter docs dev
```

## Adding a component

1. Write the visual reference in
   `packages/cli/registry/html/components/<name>.{css,html}`.
2. Add the element in `packages/elements/src/<name>.ts`, export it from
   `src/index.ts`, and add a test.
3. Run `pnpm --filter @newtui/elements gen` for the manifest and the types.
4. Add `apps/docs/meta/<name>.json` and `apps/docs/demos/<name>.html`.
5. Run `pnpm --filter docs docs:gen` and `node scripts/gen-catalog.mjs`.
6. Add a changeset: `pnpm changeset`.

Read `AGENT_GUIDE.md` for design-token and naming conventions.

## Commit convention

We use [Conventional Commits](https://www.conventionalcommits.org/):
`feat(elements): add voice-channel`, `fix(cli): keep the stylesheet`.

## AI-assisted contributions

AI tools are welcome. You may use them to write code, tests, documentation, issues, and pull request descriptions, as long as you understand and stand behind everything you submit. Maintainers may close or rework a pull request whose author does not understand its changes.

Disclosing AI usage is not required, but appreciated: [Disclosure](AI_POLICY.md#disclosure) gives the line to end the pull request body with. The full rules are in [`AI_POLICY.md`](AI_POLICY.md).
