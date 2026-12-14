# @newtui/svelte-types

Private, unpublished: types for the newt/ui Custom Elements ([#140](https://github.com/wolfstar-project/newt-ui/issues/140)) in Svelte markup. No runtime code.

```ts
import "@newtui/svelte-types"

// <newt-button variant="danger" loading onclose={onClose} />
```

`index.d.ts` is generated from `packages/elements/custom-elements.json`. Do not
edit it: run `pnpm --filter @newtui/elements gen`. `pnpm test` fails when it is
stale. Svelte 4 `on:` events are not typed.

Part of an independent, community-built project that is not affiliated with Discord Inc.
