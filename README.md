# newt/ui

Discord-inspired custom elements for any framework or none, built on a shared
`--newt-*` design-token system: one npm package, a CLI and a documentation site.

> **Not affiliated with Discord Inc.** newt/ui is an independent project,
> visually inspired by Discord's UI. See [`DISCLAIMER.md`](./DISCLAIMER.md).

## Quick start

```bash
npx newtui@latest init
```

or by hand:

```bash
npm install @newtui/elements
```

```ts
import "@newtui/elements/tokens.css"
import "@newtui/elements"
```

```html
<newt-button>Save</newt-button>
```

`--template` creates the project too, and a preset from
[newt/create](https://newtui.dev/create) means it comes out already wearing
your brand hue, radius scale and font:

```bash
npx newtui@latest init --template next --preset nt1.…
```

Coming from the React or Vue components of an earlier release? Read the
[migration guide](https://newtui.dev/docs/migration).

### Plain HTML / CSS

For stylesheets and markup of your own instead of elements:

```bash
npx newtui --legacy init
npx newtui --legacy add button embed
```

## Repository layout

A pnpm + turborepo monorepo.

```
apps/
  docs/                     The documentation site (Blume)
    content/                Guides, one page per component, changelog
    demos/                  One plain HTML example per component and block
    meta/                   Title, description and category of each page
packages/
  elements/                 `@newtui/elements`, the custom elements (Lit)
  react-types/ vue-types/ svelte-types/
                            Generated prop types
  cli/                      `newtui` CLI + registry/html (CSS reference, tokens)
  module/                   `@newtui/nuxt` Nuxt module
  mcp/                      `@newtui/mcp` MCP server for the documentation
templates/
  next-template/            Next.js starter
  nuxt-template/            Nuxt starter
```

## Design tokens

`packages/cli/registry/html/tokens.css` is the single source of truth; the
elements package ships it as `@newtui/elements/tokens.css`. Never hardcode a
value that exists as a token.

## Development

```bash
pnpm install
pnpm dev                      # all apps
pnpm --filter docs dev        # the documentation site
pnpm typecheck
pnpm build
pnpm test
node scripts/gen-catalog.mjs  # regenerate the CLI's component list
```

See [`CONTRIBUTING.md`](./CONTRIBUTING.md) and
[`AGENT_GUIDE.md`](./AGENT_GUIDE.md) for conventions.

## Using it with an agent

`npx skills add wolfstar-project/newt-ui` installs the skill in
[`skills/newt-ui`](./skills/newt-ui). `npx newtui@latest mcp init --client
claude` wires up the MCP server. Both are documented at
[newtui.dev/docs/skills](https://newtui.dev/docs/skills) and
[/docs/mcp](https://newtui.dev/docs/mcp).

## Credits

newt/ui was originally created by [newt-max](https://github.com/newt-max),
who granted permission for this fork to be maintained here on the condition
that the original authorship is credited. This repository builds on that work
— the design tokens, the component set, and the HTML/CSS spec all originate
from it. See [`NOTICE`](./NOTICE).

## License

[Apache-2.0](./LICENSE) — see [`NOTICE`](./NOTICE) for the original
authorship.
