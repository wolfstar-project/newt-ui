# Light DOM spike: `button`, `modal`, `select-menu`

Issue #140, the spike [RedStar071 asked for](https://github.com/wolfstar-project/newtui/issues/140#issuecomment-7735362321)
after choosing copy-paste delivery: light DOM, a small vanilla base class, no
Lit, no runtime dependency, files copied by the CLI. #141 only tested shadow
DOM; this records what light DOM costs.

## What exists

- `src/base.ts` (86 lines): `NewtElement` (builds once on first connect, then
  `connected()` / `disconnected()` hooks), `define()`, `oneOf()`, `part()`,
  `uid()` (page-unique ids) and `setModifiers()` (sets `block--modifier`
  classes and leaves every other class alone). It is the only shared file.
- `src/button.ts` (148), `src/modal.ts` (242), `src/select-menu.ts` (393):
  light DOM elements on the registry's own `.newt-*` classes. Their CSS is the
  registry's `button.css`, `modal.css` and `select-menu.css`, **copied next to
  the element, not imported by it**. `modal.css` gains a `.newt-modal-frame`
  block (a `<dialog>` made into a transparent full-size frame) and a rule for
  `hidden` regions; nothing else in the registry changed.
- 45 tests in jsdom, ported from #141 and extended.
- Not built: the CLI side. `newtui add button` still does what it does on
  `main`; the element files are written so that copying `base.ts`, `button.ts`
  and `button.css` is all a project needs.

## Checked in real Chrome (158)

A page with the registry CSS and the built elements, driven with Playwright.

| Check                 | Result                                                                                                                                                                                                |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Button box            | Host is `display: contents`; the inner `<button>` is the box (100 x 40 px, registry colours).                                                                                                         |
| Form submit           | A submit button inside `newt-button` submits the form natively, with `event.submitter` set to the real button and its `name`/`value` in the form data. No `ElementInternals`.                         |
| Loading               | Focusable, `aria-busy="true"`, Enter and Space do not submit.                                                                                                                                         |
| `<fieldset disabled>` | The inner button is `:disabled` with no callback.                                                                                                                                                     |
| Modal                 | `showModal()` is open and `:modal`; focus lands on the first control in the dialog; Tab stays inside; focus cannot move to the page behind (inert); Escape closes and gives focus back to the opener. |
| Modal name            | `aria-labelledby` and `aria-describedby` are plain id references that resolve. Shadow DOM needed `ariaLabelledByElements` or a text fallback.                                                         |
| Select menu           | `aria-controls` and `aria-activedescendant` resolve by id; the author's `<newt-option>`s are `display: none`; Arrow, Enter and Escape work; the form value is submitted.                              |
| Overflow              | A select panel inside an `overflow: hidden` box is clipped, as it was in shadow DOM. The CSS is `position: absolute`; the Popover API or anchor positioning would fix it and was not tried.           |

## What light DOM costs

1. **Moving the author's children breaks React and Vue.** This is the main
   finding. If the element builds markup and moves the children it was given
   into it (as `<newt-button>` and the convenience mode of `<newt-modal>` do),
   a text update still works, but a framework that later inserts a node before a
   moved sibling fails: React throws and unmounts the whole tree, Vue reports
   "The child can not be found in the parent". Reproduced with React 19.3 and
   Vue 3.5 in jsdom. Shadow DOM does not have this problem, because slotted
   children never move.
2. **The fix is to adopt the author's markup.** The author writes the registry
   markup (`<newt-button><button class="newt-btn">…`, a `<dialog>` for the
   modal) and the element only adds behaviour and sets the modifier classes.
   Nothing is moved. With that, React and Vue could insert, update and remove
   children inside the label (`<b>` inserted before text) with no error, and
   a utility class the author added (`mt-4`) survived a variant change.
   Both button and modal support it. Only the button was run against React
   and Vue; the modal's adopt mode is covered by jsdom tests only. The
   convenience mode stays only for plain HTML. If the elements ship, adopt mode should be the documented way and the
   builder mode should probably go.
3. **`<newt-select-menu>` is safe as built**: it moves nothing, because the
   author's `<newt-option>` children stay where they are and the element adds
   its own combobox and listbox beside them. React and Vue added, removed and
   reordered options without error. It does need `NewtOption` to have setters:
   Vue assigns `value` and `disabled` as properties and a getter-only property
   made that throw.
4. **Page CSS reaches inside.** `.card button { outline: 3px solid red }` hits
   the inner button (confirmed). That is the point of light DOM for utility
   classes and the cost of it for a global stylesheet.
5. **ids are global.** `aria-controls`, `aria-labelledby` and the listbox need
   unique ids; `uid()` does it (two menus or two modals on one page get
   different ids, tested).
6. **The element has no box.** The host is made `display: contents` with an
   inline style so it does not affect layout. That style is set by the element,
   not by a stylesheet.
7. **Own markup is visible to the page.** The select menu's combobox and
   options are real nodes in the page, so `document.querySelectorAll("button")`
   and a `MutationObserver` on the host see them. The menu ignores its own
   mutations (a test checks it does not rebuild forever).

## What light DOM gives

- A button needs no form code. Submit, reset, `form=`, `fieldset disabled`,
  `submitter` and the browser's own focus and keyboard behaviour all come from
  the real `<button>`. The shadow DOM version needed `ElementInternals` and
  re-implemented each of these.
- The modal's content is inside the `<dialog>`, so initial focus and
  `aria-labelledby` work as the platform intends.
- Users edit markup, add classes and read it in DevTools; the files are theirs.

## Not tested

- Screen readers, Safari and Firefox.
- Server rendering. Adopt mode starts from plain HTML, so it should hydrate in
  place, but nothing was run.
- A real Tailwind build with utility classes on these elements.
- The CLI copy flow, React/Vue/Svelte types for light DOM elements, and
  Svelte.
- Form validation UI for `required` (the browser bubble); only the validity
  state is checked.
- The remaining ~90 components. Only these three were written.

## Carried over from #141

The test cases and their structure, the exit-animation and reopen logic of the
modal, and the select menu's keyboard, typeahead, form and observer logic.
What went away: Lit, `NewtFormElement`, constructable stylesheets, the `?raw`
CSS import, `part()` and `slot` plumbing, `ariaLabelledByElements`, and the
manual focus workaround.

## For the maintainers

- Adopt mode is the framework-safe design, but it makes the author write the
  registry markup. Is that the delivery you want (copy `button.ts` and a
  markup snippet), or should the elements build the markup for plain HTML
  users and the framework wrappers (`@newtui/react`-style) stay out of scope?
- Where the CSS file goes in a project, and whether `display: contents` should
  live in the CSS instead of an inline style.
- Whether `base.ts` is copied once per project or inlined into each element.
