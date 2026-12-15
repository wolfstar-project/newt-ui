# @newtui/vue-types

Private, unpublished: types for the newt/ui Custom Elements ([#140](https://github.com/wolfstar-project/newt-ui/issues/140)) in Vue templates. No runtime code.

```ts
import "@newtui/vue-types"

// <newt-button variant="danger" loading @close="onClose" />
```

`index.d.ts` is generated from `packages/elements/custom-elements.json`. Do not
edit it: run `pnpm --filter @newtui/elements gen`. `pnpm test` fails when it is
stale. The elements need `vue.compilerOptions.isCustomElement` for `newt-*`.

Part of an independent, community-built project that is not affiliated with Discord Inc.
