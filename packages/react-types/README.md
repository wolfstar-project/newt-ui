# @newtui/react-types

Types for the `@newtui/elements` custom elements in React JSX. No runtime code.

```bash
npm install @newtui/elements
npm install -D @newtui/react-types
```

```ts
import "@newtui/react-types"

// <newt-button variant="danger" loading>Delete</newt-button>
```

`index.d.ts` is generated from `packages/elements/custom-elements.json`. Do not
edit it: run `pnpm --filter @newtui/elements gen`. `pnpm test` fails when it is
stale. Events are not typed for React: add listeners through a `ref`.

Part of an independent, community-built project that is not affiliated with Discord Inc.
