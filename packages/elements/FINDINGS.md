# Spike findings: `button`, `modal`, `select-menu`

Scope of issue #140, Phase 1. This records what was built, what was measured and,
just as important, what was **not** tested. There is no go/no-go in here: the
open decisions in the plan (distribution, shadow vs light DOM, Lit, old-line
policy) still need a maintainer, and several of the criteria below need a real
browser and a screen reader, which this spike did not have.

## What exists

- `NewtElement` (`src/base.ts`): about 100 lines, no dependencies. A shadow root
  (reusing a Declarative Shadow DOM root if the parser made one), constructable
  stylesheets with a `<style>` fallback, a render-once hook, `define()`,
  `oneOf()` and `part()` helpers.
- `<newt-button>`: shadow DOM around the registry's `.newt-btn` markup,
  form-associated, with `type="submit|reset"`, the loading state of `button.js`
  and `disabled` handling.
- `<newt-modal>`: a native `<dialog>` opened with `showModal()` inside the
  shadow root, wrapped in the registry's overlay and panel. Slots `title`,
  `description`, default and `footer`. Escape, overlay press and
  `[data-newt-modal-close]` close it, with the exit animation, and focus returns
  to the opener.
- `<newt-select-menu>` with `<newt-option>`: combobox and listbox in the shadow
  root, options as light DOM children. Arrow keys, Home and End, Enter and Space,
  Escape, Tab, typeahead, outside press, flip above when there is no room below.
  Form-associated: value, `required` validity, reset and restore.
- All three adopt the registry's existing `button.css`, `modal.css` and
  `select-menu.css` **unchanged**. The only extra CSS is a short reset in
  `modal` that turns the `<dialog>` into a transparent frame, and
  `:host { display: block }` plus `slot { display: none }` in `select-menu`.
- 29 jsdom tests.

## Measured

`pnpm --filter @newtui/elements build` (tsdown, minified, CSS embedded as an
unminified string), sizes as printed by the build:

| Entry         | Size    | gzip   |
| ------------- | ------- | ------ |
| `button`      | 9.0 kB  | 3.1 kB |
| `modal`       | 8.5 kB  | 2.9 kB |
| `select-menu` | 17.9 kB | 5.6 kB |
| shared `base` | 0.8 kB  | 0.5 kB |

Most of each file is the component stylesheet, so a CSS minifier would help
more than any choice of base class. This says nothing yet about Lit, because no
Lit variant was built.

## Learned while building

- **Parents upgrade before children.** `newt-select-menu` read
  `newt-option.value` in `connectedCallback`, but when a whole subtree is
  inserted or upgraded at once (`innerHTML`, a framework mount, a late
  `define()`), elements upgrade in tree order, so the option was still a plain
  `HTMLElement` and every value was `undefined`. The menu now reads attributes
  through helpers. The opposite order also exists: if the elements are already
  defined while the parser runs, the menu connects before its options are parsed,
  so it re-reads its options from a `MutationObserver` until the user picks
  something. Any composite element will hit both.
- **Native `<dialog>` initial focus does not reach slotted content.** The HTML
  spec's focus delegate looks at the dialog's descendants, not at shadow-including
  ones, and the slotted controls are light DOM children of the host. `newt-modal`
  therefore focuses the first control itself. That is `modal.js` logic again, only
  smaller than the focus trap it does not need to reimplement.
- **ARIA references stop at the shadow boundary.** `aria-labelledby` from the
  dialog to a slotted title cannot work. `newt-modal` uses a `label` attribute,
  else `ariaLabelledByElements` where the browser has it, else the title's text
  copied into `aria-label`. The copy goes stale if the title changes later, and
  `ariaLabelledByElements` was not exercised in a real browser. This is the
  strongest argument for deciding shadow vs light DOM per component class:
  `select-menu` keeps `aria-controls` and `aria-activedescendant` inside one
  root and has no such problem; `modal` does.
- **The native `<dialog>` removes the part of `modal.js` that was hardest to
  get right** (focus trap, `inert`, Escape, top layer) on paper. Whether it
  matches Radix's behaviour for nested overlays, scroll lock and focus return was
  not tested.
- **Form association has no jsdom support** (`setFormValue`, `setValidity` and
  `showModal` are all missing). `src/test-setup.ts` stubs them, so those tests
  prove the element's logic, not the browser behaviour. Phase 2 should run
  element tests in a real browser (Playwright browser mode).
- A shadow-root `<button>` is outside the page's form, so `newt-button` has to
  submit and reset the form itself through `ElementInternals.form`.

## Not tested

| Criterion                                  | Status                                                                                                                                                                                                |
| ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Screen readers (VoiceOver, NVDA, JAWS)     | Not tested. Roles and states follow the registry markup, but `aria-describedby` (modal), the listbox label and `aria-invalid` (select-menu) are not carried over, and none of it was verified by ear. |
| Real focus trap / `inert` / Escape         | Not tested: relies on the browser's `<dialog>`. Declarative Shadow DOM reuse in `base.ts` only covers upgrade after parse.                                                                            |
| Popover API, anchor positioning            | Not used. `select-menu` still uses the registry's absolute positioning plus a manual flip.                                                                                                            |
| Collision-aware positioning                | Only above/below; no horizontal flip, no scroll-parent handling.                                                                                                                                      |
| SSR / Declarative Shadow DOM in Nuxt, Next | Not tested. The base class tolerates a pre-attached root, but no server renders one yet.                                                                                                              |
| `::part()` surface                         | Part names are set; no consumer styling was tried.                                                                                                                                                    |
| Lit vs hand-rolled                         | Only the hand-rolled base was built. No comparison exists.                                                                                                                                            |
| Shadow vs light DOM                        | Only shadow DOM was built. No light DOM variant exists to compare.                                                                                                                                    |
| Form submission, `FormData`, autofill      | Only against stubs.                                                                                                                                                                                   |
| Framework interop (React 19, Vue, Svelte)  | Not tried; no types package exists yet.                                                                                                                                                               |

## Phase 2: static components (partial)

Eleven of the 55 registry components that declare no `js` in `registry.json`
(55 of its 80 entries) are ported through
`defineStatic()` (`src/static.ts`): `avatar`, `badge`, `card`, `divider`,
`inline-code`, `kbd-tag`, `notif-badge`, `progress`, `role-tag`, `skeleton` and
`typing-indicator`. The remaining 44 are not.

- **A single root with a slot is cheap.** Each element is about 10 lines plus the
  registry's own `.css`, imported as text; 0.6 to 1.6 kB minified per element on
  top of a shared 1.1 kB for the factory and 0.8 kB for the base.
- **BEM children in light DOM cannot be styled by the registry's CSS.** A
  selector such as `.newt-avatar img` does not reach a slotted `<img>` from
  inside the shadow root. `avatar` needed an extra `::slotted(img)` rule. Every
  compound component (`.newt-x__title`, `.newt-x__body`) needs either named slots
  with the wrapper in the shadow tree (as in `card`) or `::slotted()` rewrites of
  its stylesheet. That is a per-component design decision, which is why the
  other 44 were not batch-ported.
- **Empty named slots leave their wrapper's margin behind** (`card`'s title has
  `margin: 0 0 4px`). `data-slot` wrappers are hidden on `slotchange` to avoid it.
- **`alert` was left out** because its tone icon (four SVGs) is not in the HTML
  registry's markup for every tone.
- **Layout styles on a `display: contents` host do nothing.** Inline hosts use
  `contents`, so `position`, `width` or `flex` set on `<newt-badge>` is ignored.
  Elements that a consumer sizes or positions get a real box instead:
  `card`, `divider`, `progress` and `skeleton` are `display: block`, and
  `notif-badge` is `inline-flex`, the registry's own `display`. Everything else
  is styled through `::part()`. Which `display` suits each remaining component
  is a per-component call; none of this was checked in a browser.
- **`base.ts` had a bug on the no-constructable-stylesheets path**, found while
  writing Phase 2: the `<style>` fallback was appended before the render check,
  so the root looked server-rendered and `render()` never ran. Fixed by
  rendering first and adopting styles after it.
- **No `custom-elements.json` yet.** `@custom-elements-manifest/analyzer` reads
  class declarations and literal `customElements.define()` calls. The factory
  and the `define()` helper hide both, so a manifest generated today would be
  empty for these elements. Phase 4 settled it below.
- **Tests still run in jsdom.** They check that two sheets are adopted (the host
  rule and the component's), not what they contain, and cover the class and
  attribute logic only. Nothing verifies the visual result. A real browser runner is still outstanding.

## Suggested next steps

1. Maintainers answer the Phase 0 questions on the issue.
2. Add a browser test runner and re-run these tests there; fix what breaks.
3. Build the Lit and light DOM variants for at least `modal`, and compare with the
   numbers above, before choosing.
4. Test the three elements with a screen reader on at least one platform.
5. Only then decide go/no-go for Phase 2.

## Phase 3 (first slice): `spoiler`, `radio-group`

- `<newt-spoiler>` reuses `spoiler.css` and the chip logic of `spoiler.js`
  (`inert` content, `role="button"` while hidden, Enter and Space). It reflects
  a `revealed` attribute and fires `change`.
- `<newt-radio-group>` is form-associated and owns the state: `value`, a roving
  tabindex, arrows, Home and End, RTL-aware, with reset and restore. The
  `newt-radio` children render the registry's `.newt-radio` button and a
  `description` slot. `role="radiogroup"` sits in the group's shadow root and
  the `role="radio"` buttons in each child's, which relies on the browser
  flattening the accessibility tree across slots. **That was not checked with a
  screen reader.**
- The group talks to its radios through attributes (`checked`, `data-tab-stop`),
  never through their properties, for the same upgrade-order reason as
  `select-menu` above.
- Still not ported from Phase 3: `checkbox`, `switch`, `slider`, `number-input`,
  `pin-input`, `tag-input`, `color-picker`, `token-field`, `entity-select`,
  the overlays other than `modal`, `tabs`, `tree`, `calendar`,
  `command-palette`, `toast`, `scrollbar`, `expressions-picker` and `markdown`.

## Phase 4 (first slice): manifest and types packages

Only the types half of Phase 4 is done. The docs site, the blocks, `@newtui/nuxt`
and `@newtui/mcp` are untouched.

- **The analyzer is not used.** It cannot see the `defineStatic` classes (above),
  so `custom-elements.json` is built by loading every entry point in jsdom and
  asking each defined element what it declares: `observedAttributes`, a new
  `static meta` (`ElementMeta` in `src/base.ts`: enum values, boolean and number
  attributes, attributes read but not observed, events) and the slots and parts
  of the shadow tree it renders. The output follows the manifest schema 2.1.0,
  so a tool that reads one can read this, but it carries only what the types
  need: attributes, events, slots and CSS parts. No
  descriptions, no properties, no methods.
- **One source, checked by the test run.** `src/gen/gen.test.ts` snapshots the
  manifest and the three `index.d.ts` files with `toMatchFileSnapshot`. `pnpm
  test` fails when one is stale; `pnpm --filter @newtui/elements gen` rewrites
  them. No workflow change was needed, because the repo's `pnpm test` already
  runs there. A test also checks that the entry list matches the package's
  `exports`.
- **`@newtui/react-types`, `@newtui/vue-types`, `@newtui/svelte-types`** are
  private and unpublished, like the elements. Each has a `check.ts(x)` that
  `tsc --noEmit` compiles with `@ts-expect-error` on a wrong value, so a
  generator that stopped emitting a type would fail the typecheck rather than
  go unnoticed. That runs against the real `@types/react`, `vue` and `svelte`,
  but not in a real project: no template or app imports them yet.
- **Events are typed for Vue and Svelte, not React.** React 19 attaches an `on*`
  prop of a custom element as a listener under the exact name after `on`, which
  the type cannot express safely for names such as `change`, so React code adds
  listeners through a `ref`. This was read from the React 19 release notes, not
  tried.
- **`static meta` is written by hand next to `observedAttributes`.** The test
  does not check it against the element: an attribute with no entry in `meta`
  is a `string` even where it is a flag, and nothing fails. The manifest is
  built from `observedAttributes` and `meta`, so no test can tell the two apart. Properties are not typed at all; only attributes and events are.
- **Kebab attribute names** (`no-line` on `newt-divider`) are emitted as written.
  Vue may expect `noLine` for a prop key; not checked in an SFC.
- **Turbo.** The `gen` test reads the three `index.d.ts` files outside the
  package, so `turbo.jsonc` lists them as inputs of `@newtui/elements#test`;
  without that a cached pass would hide a hand edit.
- **Not done:** a `ref`-typed element (`HTMLElementTagNameMap` exists in each
  source file but is not emitted), `@vue/language-tools` checking in an SFC
  (the check reads `$props` directly), Svelte 4 `on:` events, and publishing.

## Phase 5 (first slice): `newtui migrate elements`

Only the migration path is done. **Nothing is removed**: `apps/www/registry`,
`apps/vue/registry`, their builders and the React and Vue CLI paths stay, and
no major release is cut.

- **Why nothing is removed.** About 16 of roughly 90 components exist as
  elements, the Phase 0 decisions (distribution, shadow vs light DOM, the old
  line, wolfstar.rocks#658) are unanswered, and `@newtui/elements` is private
  and unpublished. Deleting the registries now would leave the library with
  fewer components than it has today.
- **`newtui migrate elements [--dry-run]`** (`packages/cli/src/utils/elements.ts`)
  reads each source file under the project (not `node_modules`, build output or
  the installed `ui` folder), finds the `Button` and `Badge` it imported from a
  `…/ui/button` or `…/ui/badge` path, and rewrites their tags, their import
  (to `@newtui/elements/<name>`) and the props that were renamed:
  `fullWidth`/`full-width` → `full`, and a badge's `variant` → `tone` (the
  default value is dropped).
- **It reports rather than guesses.** `as`, `asChild`, `href`, `target`, `rel`,
  `emoji*`, `leading`, `trailing`, `launchIcon`, spread props, and a button
  `size` of `icon` or `message` are left as written and listed as review notes.
  A name used outside a tag (`styled(Button)`) keeps its import.
- **Limits.** It is text based, not a parser: it follows braces and quotes to
  find a tag's end but does not understand JSX or a Vue template. A bound prop
  (`:full-width="x"`) is renamed and flagged, not checked. Events, slots and
  the compound components are not mapped. It was run on test strings only, not
  on a real React or Vue project, and `@newtui/elements` cannot be installed
  yet, so the output has not been compiled.
- **Also flagged, not fixed:** Vue `<template #leading>` slots, a bound
  `:dot`/`:full-width` (the element reads the attribute, so a bound `false`
  may still count in Vue), `variant="link"` (the registry button draws a
  launch icon the element does not), and `v-bind`. Not handled and not
  verified: SSR (the rewritten import runs on the server in a Next server
  component or Nuxt `<script setup>`), Vue's `compilerOptions.isCustomElement`
  for `newt-*`, and whether `className` reaches `class` under React 18.
- **Not done:** the other ported elements (`avatar`, `card`, `divider`,
  `progress`, …), `init` installing `@newtui/elements`, the migration guide,
  the removal, the docs updates and the `@next` prerelease.
