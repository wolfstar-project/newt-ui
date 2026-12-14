# @newtui/vue-types

Types for the `@newtui/elements` custom elements in Vue templates. No runtime code.

```bash
npm install @newtui/elements
npm install -D @newtui/vue-types
```

```ts
import "@newtui/vue-types"

// <newt-button variant="danger" loading @close="onClose" />
```

`index.d.ts` is generated from `packages/elements/custom-elements.json`. Do not
edit it: run `pnpm --filter @newtui/elements gen`. `pnpm test` fails when it is
stale. The elements need `vue.compilerOptions.isCustomElement` for `newt-*`.

Part of an independent, community-built project that is not affiliated with Discord Inc.
