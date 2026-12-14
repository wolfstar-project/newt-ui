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

## Suggested next steps

1. Maintainers answer the Phase 0 questions on the issue.
2. Add a browser test runner and re-run these tests there; fix what breaks.
3. Build the Lit and light DOM variants for at least `modal`, and compare with the
   numbers above, before choosing.
4. Test the three elements with a screen reader on at least one platform.
5. Only then decide go/no-go for Phase 2.
