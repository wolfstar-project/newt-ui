---
name: newt-ui-components
description: Use when adding, porting, or restyling a newt/ui component in HTML/CSS or as a custom element, including its demo and docs.
---

# newt/ui components

A component is done when the reference and the element look identical.

## The parts

1. **HTML/CSS** — `packages/cli/registry/html/components/<name>.{css,html,js}`.
   BEM-lite classes prefixed `newt-`: `.newt-block`, `.newt-block__element`,
   `.newt-block--variant`. This is the visual spec.
2. **Element** — `packages/elements/src/<name>.ts`, exported from
   `src/index.ts`, with a test beside it. Conventions are in `AGENT_GUIDE.md`
   ("Custom elements") and the reasons in `packages/elements/FINDINGS.md`.
3. **Docs** — `apps/docs/meta/<name>.json`, its category in
   `apps/docs/categories.json`, `apps/docs/demos/<name>.html`, and the page
   `pnpm --filter docs docs:gen` writes, with accessibility notes added to
   `scripts/gen-component-docs.mjs`.

## Rules

- Variant modifiers describe **state or intent**, never appearance:
  `--danger`, `--success`, `--online`. Not `--red`, `--green`.
- Logical properties only. `margin-inline-start`, `inset-inline-start` —
  never their physical spellings. A sideways transform multiplies by
  `var(--newt-dir)`.
- Tokens only. Every colour, radius, font, shadow, easing, and duration comes
  from a `--newt-*` variable. If a value has no token, add the token; do not
  inline a hex.
- The element imports the reference stylesheet with `?raw` and renders the
  same classes. Do not fork the CSS.
- Attributes are the API; events, slots and `part` names are documented in the
  element's doc comment, which the docs page reads.
- Behaviour from the original `.js` file lives in the element. Keep the
  escape-key and overlay-click handling, the auto-dismiss timers, and the
  copy-to-clipboard feedback.
- Keep the ARIA roles and attributes from the original markup, and keep focus
  states visible. Dialogs are `role="dialog"` with a label. Presence dots have
  no role: a list of members must not become a list of live regions. A dot
  names its state with visually hidden text.
- ARIA ID references do not cross a shadow root: keep both ends on one side.

## Workflow

1. Read the HTML/CSS source and its demo markup before writing anything.
2. Write the element, matching the CSS rule by rule, and its test.
3. `pnpm --filter @newtui/elements gen`, then meta, demo and docs page.
4. `node scripts/gen-catalog.mjs`, then `pnpm typecheck && pnpm build`.
5. Render it in a browser. A component that only typechecks, or only passes
   jsdom tests, has not been verified.
