# @newtui/elements (spike)

Light DOM custom elements for newt/ui, copied into a project by the CLI. Not
published and not built by `newtui add` yet: this is the spike that records what
light DOM costs. See [`FINDINGS.md`](./FINDINGS.md).

```html
<link rel="stylesheet" href="button.css" />
<script type="module" src="button.js"></script>

<newt-button variant="danger" size="sm">Delete</newt-button>
```

An element builds the registry's own `.newt-*` markup in the page, or adopts the
markup the author wrote. There is no shadow root, no Lit and no runtime
dependency. Each element is one `.ts` file plus the registry stylesheet of the
same name, and shares only `base.ts`.

```sh
pnpm --filter @newtui/elements test       # jsdom
pnpm --filter @newtui/elements typecheck
pnpm --filter @newtui/elements build      # checks each element compiles alone
```
