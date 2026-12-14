# @newtui/svelte-types

Types for the `@newtui/elements` custom elements in Svelte markup. No runtime code.

```bash
npm install @newtui/elements
npm install -D @newtui/svelte-types
```

```ts
import "@newtui/svelte-types"

// <newt-button variant="danger" loading onclose={onClose} />
```

`index.d.ts` is generated from `packages/elements/custom-elements.json`. Do not
edit it: run `pnpm --filter @newtui/elements gen`. `pnpm test` fails when it is
stale. Svelte 4 `on:` events are not typed.

Part of an independent, community-built project that is not affiliated with Discord Inc.
