# nuxt-template

A minimal [Nuxt 4](https://nuxt.com) starter preconfigured with
[newt/ui](https://newtui.dev): Discord-inspired custom elements.

## Getting started

```bash
pnpm install
pnpm dev
```

Open http://localhost:3000. When you copy this template out of the repository,
replace `workspace:^` in `package.json` with the latest version.

## What is set up

`@newtui/nuxt` registers the elements on the client, loads the `--newt-*`
tokens, tells Vue to leave `<newt-*>` tags to the browser and types them in
templates.

newt/ui is an independent project and is not affiliated with Discord Inc.
