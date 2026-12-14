# next-template

A minimal [Next.js](https://nextjs.org) + React 19 starter preconfigured with
[newt/ui](https://newtui.dev): Discord-inspired custom elements.

## Getting started

```bash
pnpm install
pnpm dev
```

Open http://localhost:3000. When you copy this template out of the repository,
replace `workspace:^` in `package.json` with the latest version.

## What is set up

- `app/globals.css` imports `@newtui/elements/tokens.css`, the `--newt-*` tokens.
- `app/newt-elements.tsx` registers the elements in the browser.
- `newt-ui.d.ts` types the `<newt-*>` tags in JSX.

Listen to element events through a `ref`: the types do not cover React event
props.

newt/ui is an independent project and is not affiliated with Discord Inc.
