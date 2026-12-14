---
name: newt-ui-components
description: Use when adding, porting, or restyling a newt/ui component in HTML/CSS, React, or Vue, including its demo and docs.
---

# newt/ui components

A component is done when it exists in all three forms and they look identical.

## The three forms

1. **HTML/CSS** — `packages/cli/registry/html/components/<name>.{css,html,js}`.
   BEM-lite classes prefixed `newt-`: `.newt-block`, `.newt-block__element`,
   `.newt-block--variant`. This is the visual spec.
2. **React** — `apps/www/registry/bases/newt/ui/<name>.tsx`. `cva` for variants,
   `cn` for merging, `React.forwardRef` + `displayName`, compound exports for
   sub-elements (`Embed`, `EmbedTitle`, `EmbedField`, …), and the `*Variants`
   object exported alongside. `"use client"` only when it uses hooks or events.
3. **Vue** — `apps/vue/registry/bases/newt/ui/<name>/`: one `.vue` per
   sub-component (`<script setup lang="ts">`), plus `index.ts` re-exporting
   them and defining the `cva` variants and `VariantProps` types.

Plus, every time: a demo (`examples/<name>-demo.tsx` /
`examples/<Pascal>Demo.vue`), one docs page for both frameworks
(`apps/docs/content/docs/components/<name>.mdx`, whose source-derived
starter `pnpm --filter docs docs:gen` writes with API tables),
`registry/meta/<name>.json`, and an
entry in the shared `apps/www/registry/registry-categories.ts` taxonomy.

## Rules

- Variant modifiers describe **state or intent**, never appearance:
  `--danger`, `--success`, `--online`. Not `--red`, `--green`.
- Logical properties only. `margin-inline-start`, `inset-inline-start`,
  `ms-*`, `ps-*`, `start-*`, `end-*`, `rounded-s|e|ss|se|es|ee-*`,
  `text-start|end` — never their physical spellings. A sideways transform
  multiplies by `var(--newt-dir)`, and a directional glyph carries
  `rtl:-scale-x-100`.
- Tokens only. Every colour, radius, font, shadow, easing, and duration comes
  from a `--newt-*` variable, reached through the Tailwind utility
  (`bg-newt-bg-elevated`, `text-newt-text-muted`, `shadow-elevation-high`,
  `ease-newt`, `duration-fast`). If a value has no token, add the token; do
  not inline a hex.
- Radii and the sans and mono stacks come from the tokens, not the host's
  Tailwind scale: `rounded-[var(--newt-radius-md)]`,
  `font-[family-name:var(--newt-font-sans)]`. `rounded-md` and `font-sans`
  follow the app that installs the component, and
  `packages/cli/src/registry/newt-scale.test.ts` fails on them.
- Anything the utilities cannot express (odd pixel values, keyframes,
  gradients) goes in a Tailwind arbitrary value or an inline
  `style={{ … var(--newt-*) }}` — still referencing the token.
- The React and Vue versions expose the same prop names, the same variant
  names, and the same defaults. A user switching frameworks should only change
  the import.
- Behaviour from the original `.js` file is ported to React state / Vue refs.
  Keep the escape-key and overlay-click handling, the auto-dismiss timers, and
  the copy-to-clipboard feedback.
- Keep the ARIA roles and attributes from the original markup, and keep focus
  states visible. Dialogs are `role="dialog"` with a label.
  Presence dots have no role: a list of members must not become a list of
  live regions. A dot names its state with visually hidden text (`label`).
- Class names in the React/Vue sources are Tailwind utilities only — the
  `newt-` BEM names belong to the HTML distribution, not to the framework
  ports (`data-*` attributes for state are fine).
- A finished MDX page has explanatory prose, at least one working preview,
  an API reference for every custom props interface, accessibility guidance,
  and its token list. Add paired React/Vue variant demos when another state
  teaches something the default preview cannot.

## Custom Elements spike

`packages/elements` (private, unreleased, issue #140) is an experiment in
shipping these components as `newt-*` Custom Elements. It is not a fourth form
you have to keep in parity: do not port a component there unless the task says
so. When it does, follow `AGENT_GUIDE.md` §9b and read
`packages/elements/FINDINGS.md` for what is and is not established.

## Workflow

1. Read the HTML/CSS source and its demo markup before writing anything.
2. Port to React and Vue, matching the CSS rule by rule.
3. Write both demos from the original `.html` example.
4. Write both docs pages.
5. Add `meta/<name>.json` and the category entry.
6. `node scripts/gen-registry.mjs`, then `pnpm typecheck && pnpm build`.
7. Render it. A component that only typechecks has not been verified.
