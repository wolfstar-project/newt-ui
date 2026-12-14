# Spike findings: `button`, `modal`, `select-menu`

Issue #140, Phase 1.

## Phase 0 decisions

Settled by the maintainer on 2026-12-14:

| Question           | Decision                                                                     |
| ------------------ | ---------------------------------------------------------------------------- |
| Distribution       | npm only: `@newtui/elements`. `newtui add` stops copying component source.   |
| Rendering          | Shadow DOM.                                                                  |
| Base class         | Lit.                                                                         |
| wolfstar.rocks#658 | Waits. It is looked at only after this rebuild is approved (by @RedStar071). |
| Types packages     | In this monorepo (assumed from the plan's recommendation; not asked).        |

Still open: whether the old React and Vue registries stay installable from a
final tag once they are removed.

## What exists

- `NewtElement` (`src/base.ts`): a `LitElement`, plus `define()`, `oneOf()`,
  `sheet()` and `part()` helpers. `NewtFormElement` (`src/form.ts`) adds form
  association: value, validity, disabled fieldsets, reset and restore.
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
- jsdom tests for the behaviour of every interactive element.

## Measured

`pnpm --filter @newtui/elements build` (tsdown, minified, CSS embedded as an
unminified string), sizes as printed by the build. `lit` is a dependency and is
not included: it is loaded once for the whole library.

| Entry         | Size    | gzip   |
| ------------- | ------- | ------ |
| `button`      | 8.6 kB  | 2.9 kB |
| `modal`       | 8.8 kB  | 3.1 kB |
| `select-menu` | 17.3 kB | 5.5 kB |

Most of each file is the component stylesheet, so a CSS minifier would help
more than anything else.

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
| Real focus trap / `inert` / Escape         | Not tested: relies on the browser's `<dialog>`. Server-rendered roots need `@lit-labs/ssr-client` hydration support.                                                                                  |
| Popover API, anchor positioning            | Not used. `select-menu` still uses the registry's absolute positioning plus a manual flip.                                                                                                            |
| Collision-aware positioning                | Only above/below; no horizontal flip, no scroll-parent handling.                                                                                                                                      |
| SSR / Declarative Shadow DOM in Nuxt, Next | Not tested. The base class tolerates a pre-attached root, but no server renders one yet.                                                                                                              |
| `::part()` surface                         | Part names are set; no consumer styling was tried.                                                                                                                                                    |
| Form submission, `FormData`, autofill      | Only against stubs.                                                                                                                                                                                   |
| Framework interop (React 19, Vue, Svelte)  | Not tried; no types package exists yet.                                                                                                                                                               |

## Phase 2: static components

Every registry component without behaviour is an element, built on
`defineStatic()` (`src/static.ts`) over the registry's own `.css`.

- **Compound components** (`.newt-x__title`, `.newt-x__body`) are rendered
  inside the shadow tree from attributes and named slots; repeated parts are
  child elements (`newt-member`, `newt-step`, `newt-audit-entry`).
- **Sibling selectors** (`:last-child`, `+`) cannot work on a single node in a
  shadow root. `rewrite()` turns them into `:host(...)` selectors, so the
  registry file stays the only source of the declarations.
- **Two elements have no shadow root**: `newt-table` and `newt-typeset`. A
  native table and rendered Markdown keep their semantics only in one tree, and
  a shadow stylesheet cannot reach them (`src/light.ts`).
- **`direction` has no element**: `dir` is native.
- **`<details name>` does not group across shadow roots**, so `newt-accordion`
  implements `exclusive` itself.
- **Layout styles on a `display: contents` host do nothing.** Elements a
  consumer sizes or positions get a real box; the rest are styled through
  `::part()`.
- Attribute names avoid the global HTML ones: a heading is `heading`, never
  `title`.

## Phase 3: interactive and form elements

Every interactive component of the registry has an element.

- **Form controls** are form-associated and submit like native ones: `input`,
  `textarea`, `select`, `switch`, `checkbox`, `radio-group`, `slider`,
  `number-input`, `pin-input`, `tag-input`, `color-picker`, `token-field`,
  `file-upload`, `entity-select`, `permission`, `calendar`, `composer`.
- **A text control keeps its label, help and error in its own shadow root**
  (`src/field.ts`), because `for` and `aria-describedby` cannot cross roots.
  There is no separate `newt-label`.
- **Where ARIA IDs must link author elements, the hosts carry the roles**
  (`tabs`, `tree`, menus), so both ends stay in the light DOM. Where they must
  link to a control inside a shadow root (`command-palette`, `entity-select`),
  the rows are data-only children rendered inside that root.
- **`tooltip` cannot use `aria-describedby`**; it sets `aria-description` on the
  trigger, which browser and screen reader support unevenly.
- **Dialogs** (`modal`, `drawer`, `command-palette`, `expressions-picker`) use a
  native `<dialog>`. `channel-info` and `app-launcher` are shown in place and
  share `src/panel.ts`, which uses `inert` for the modal variant instead of the
  hand-written focus trap of the HTML scripts.
- **`markdown`** keeps the parser of the React and Vue registries
  (`src/markdown-syntax.ts`) and renders its tree with other elements.
- A form element must not sync its value before it connects: Lit runs property
  setters from the base constructor, before a subclass's private members exist.

### Differences from the React and Vue components

Simplified in this port, and worth a look before those registries are removed:

- `expressions-picker`: no category rail, no collapsible sections, fixed English
  labels.
- `markdown`: code blocks are not highlighted.
- `popover`, `dropdown`, `context-menu`: CSS positioning only, without the
  collision handling the Radix and Reka primitives did.
- `app-launcher`: no `AppLauncherPromoCard` element.
- `calendar`, `command-palette`, `pagination`: nav glyphs are text characters
  and the palette's footer hints are fixed English.

## Phase 4: manifest and types packages

- **The analyzer is not used.** It cannot see the `defineStatic` classes (above),
  so `custom-elements.json` is built by loading every entry point in jsdom and
  asking each element what it declares: Lit's `static properties`, `static
  events`, and the slots and parts of the shadow tree it renders. The three
  data-only elements (`newt-option`, `newt-palette-group`,
  `newt-palette-item`) are not Lit elements, so they carry a `static meta`.
  The output follows the manifest schema 2.1.0, but holds only what the types
  need: attributes, events, slots and CSS parts. No descriptions, no
  properties, no methods.
- **One source, checked by the test run.** `src/gen/gen.test.ts` snapshots the
  manifest and the three `index.d.ts` files with `toMatchFileSnapshot`. `pnpm
  test` fails when one is stale; `pnpm --filter @newtui/elements gen` rewrites
  them. The test reads the entry list from the package's `exports` and fails
  when a defined element is exported by none of them.
- **`@newtui/react-types`, `@newtui/vue-types`, `@newtui/svelte-types`** each
  have a `check.ts(x)` that `tsc --noEmit` compiles with `@ts-expect-error` on
  a wrong value. That runs against the real `@types/react`, `vue` and `svelte`,
  but not in a real project.
- **Events are typed for Vue and Svelte, not React.** React 19 attaches an `on*`
  prop of a custom element as a listener under the exact name after `on`, which
  the type cannot express safely for names such as `change`, so React code adds
  listeners through a `ref`. This was read from the React 19 release notes, not
  tried. Every event is typed as `Event`; its `detail` is not.
- **`static events` is written by hand.** Nothing checks it against what an
  element dispatches.
- **JavaScript-only properties are not typed** (for example `items` or
  `categories`): only attributes and events are.
- **Kebab attribute names** (`no-line` on `newt-divider`) are emitted as written.
  Vue may expect `noLine` for a prop key; not checked in an SFC.
- **Turbo.** The `gen` test reads the three `index.d.ts` files outside the
  package, so `turbo.jsonc` lists them as inputs of `@newtui/elements#test`.

## Phase 4: documentation site

- **One demo per page.** Each component and block has one HTML file in
  `apps/docs/demos/`, shown live and as code. The React and Vue variant
  examples are gone.
- **Component pages are generated.** `pnpm --filter docs docs:gen --force`
  rewrote all 97 pages: a preview, installation, the API read from the
  manifest and doc comments, tokens and accessibility notes. The hand-written
  React and Vue prose on the old pages was removed, not ported.
- **Guides are only partly rewritten.** `rtl` and `theming` describe the
  elements; installation, CLI, registry, forms and framework guides still
  describe the React and Vue copies and belong to phase 5.
- **Open Graph images were not built locally**: the renderer fetches Google
  Fonts, which the build environment blocks. The rest of the build and its
  checks pass with them turned off.

## Gaps against the React components

Most differences are names (`variant` became `tone`, `pill`, `narrow`,
`sheet` or `type`) or content that is now slotted. These are missing
behaviour, found by comparing React props with element attributes; the
comparison was not exhaustive:

- **Translation.** Many strings are fixed English (close and dismiss buttons,
  previous and next in calendar and pagination, the steppers in number input,
  reveal and copy in token field, the composer and palette names). The React
  components took `*Label` props for them.
- `newt-gallery` has no spoiler or "+N" count, and `newt-section` no spoiler.
- `newt-table` only styles a native table: no sort or selection helpers.
- Also see the phase 3 list above.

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

## Suggested next steps

1. Add a browser test runner to CI and run these tests there.
2. Test the overlays and form controls with a screen reader on at least one
   platform.
3. Verify server rendering with `@lit-labs/ssr` and its hydration support.
