# @newtui/nuxt

Nuxt module for [newt/ui](https://newtui.dev): registers the Discord-inspired
`<newt-*>` custom elements, loads their `--newt-*` design tokens and types them
in templates.

## Installation

```bash
pnpm add @newtui/nuxt @newtui/elements
```

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  modules: ["@newtui/nuxt"],
})
```

```vue
<template>
  <newt-button>Send</newt-button>
</template>
```

## Options

```ts
export default defineNuxtConfig({
  modules: ["@newtui/nuxt"],
  newt: {
    css: true,
    elements: true,
    nuxtUi: false,
  },
})
```

| Option     | Default | Description                                             |
| ---------- | ------- | ------------------------------------------------------- |
| `css`      | `true`  | Load `@newtui/elements/tokens.css`.                     |
| `elements` | `true`  | Register every element on the client, after hydration.  |
| `nuxtUi`   | `false` | Restyle Nuxt UI from the tokens, with the object below. |

```ts
// app.config.ts, with nuxtUi: true
import { newtNuxtUi } from "@newtui/nuxt/nuxt-ui"

export default defineAppConfig({ ui: newtNuxtUi })
```

## Development

```bash
pnpm build       # nuxt-module-build -> dist
pnpm typecheck   # tsc --noEmit
```
