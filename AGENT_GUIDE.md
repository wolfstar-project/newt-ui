# AGENT_GUIDE.md — Building components for newt/ui

This document is written for AI agents (and humans) extending **newt/ui**, the
Discord-native component library published by WolfStar. Follow it exactly when
adding, modifying, or porting components, so the library stays visually and
structurally consistent regardless of who — or what — builds the next piece.

> **Trademark note**: newt/ui is an independent, community-built project. It is
> _visually inspired by_ Discord's client design but is **not affiliated with,
> endorsed by, or sponsored by Discord Inc.** in any way. See `DISCLAIMER.md`
> at the repo root for the full notice — its terms (no Discord logos/wordmarks,
> no copyrighted assets, "Discord-inspired" framing in all copy) apply to every
> component, doc page, and example added to this library.

## 0. Repository structure (monorepo)

newt/ui is a pnpm + turborepo monorepo mirroring shadcn-ui (React) and
shadcn-vue (Vue). Every component exists in three forms:

| Form                             | Location                                                                                   | Notes                                                              |
| -------------------------------- | ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------ |
| HTML/CSS (canonical visual spec) | `packages/cli/registry/html/components/<name>.{css,html,js}`                               | Original sources. `tokens.css` lives next to them.                 |
| React                            | `apps/www/registry/bases/newt/ui/<name>.tsx` + `examples/<name>-demo.tsx`                  | `cva` + `cn` + Tailwind utilities mapped to `--newt-*` tokens.     |
| Vue                              | `apps/vue/registry/bases/newt/ui/<name>/{Pascal.vue,index.ts}` + `examples/PascalDemo.vue` | SFC `<script setup lang="ts">`, variants exported from `index.ts`. |
| Shared docs                      | `apps/docs/content/docs/components/<name>.mdx`                                             | One page renders the paired React and Vue demos.                   |

Per-component metadata lives in `apps/www/registry/meta/<name>.json`
(`title`, `description`, `dependencies`, `registryDependencies`, `vueFiles`).
Run `node scripts/gen-registry.mjs` after adding or renaming a component: it
regenerates `registry-ui.ts`, `registry-examples.ts`, `__registry__/` for both
apps and each app's root `registry.json` (shadcn registry schema).

Tailwind token classes (both apps, see `tailwind.config.ts` → `newtPreset`):
`bg-newt-bg-base|surface|elevated|floating|input|hover|active`,
`border-newt-border|border-subtle|border-strong`, `outline-newt-focus-ring`,
`text-newt-text-primary|secondary|muted|link`,
`bg-newt-brand|brand-hover|brand-active`, `bg-newt-online|idle|dnd|offline|danger|danger-hover`,
`rounded-full`, `font-display`, `shadow-elevation-low|high`,
`h-newt-control-xs|sm|md`, `min-h-newt-control-xs|sm|md`,
`ease-newt|newt-in|newt-out|newt-overlay`, `duration-instant|fast|base|slow`.

Radii and the sans and mono stacks are read from the tokens, never from the
host's Tailwind scale: `rounded-[var(--newt-radius-sm|md|lg)]` and
`font-[family-name:var(--newt-font-sans|mono)]`. `rounded-md` and `font-sans`
follow the app that installs the component (Nuxt UI sets `rounded-md` to 12px),
so `packages/cli/src/registry/newt-scale.test.ts` refuses them.

## 1. What newt/ui is

newt/ui is a **copy-into-your-project** component library (shadcn-style, not an
npm runtime dependency). Components are plain HTML/CSS with optional vanilla JS,
plus framework wrappers (React first). Everything is built from a single token
file (`tokens.css`) so any component automatically matches Discord's actual
client surfaces, colors, and motion.

Source of truth for tokens: `packages/cli/registry/html/tokens.css`, `:root`
block (mirrored into `apps/www/styles/globals.css` and
`apps/vue/app/assets/css/main.css`). Never hardcode a
color, radius, font, or shadow — reference a `--newt-*` variable. If a value you
need doesn't exist as a token, propose adding it to `:root` rather than inlining
a raw hex code.

## 2. Naming conventions

- All classes are prefixed `newt-` and follow BEM-lite: `.newt-block`,
  `.newt-block__element`, `.newt-block--variant`.
- Component file names are kebab-case and match the primary class:
  `status-indicator.html` → `.newt-status`.
- Variant modifiers describe **state or intent**, not appearance:
  use `--danger`, `--success`, `--online`, not `--red`, `--green`.

## 3. Reference palette (dark theme)

| Token                                              | Value                                         | Use for                              |
| -------------------------------------------------- | --------------------------------------------- | ------------------------------------ |
| `--newt-bg-base`                                   | `#2c2d32`                                     | App background, deepest layer        |
| `--newt-bg-surface`                                | `#323339`                                     | Sidebars, channel lists              |
| `--newt-bg-elevated`                               | `#36373e`                                     | Cards, main content, modals          |
| `--newt-border`                                    | `rgba(151, 151, 159, 0.2)`                    | Hairlines, dividers                  |
| `--newt-border-subtle`                             | `rgba(151, 151, 159, 0.122)`                  | Edges of floating lists and menus    |
| `--newt-border-strong`                             | `rgba(151, 151, 159, 0.439)`                  | Hovered control edges                |
| `--newt-focus-ring`                                | `#6aa8f4`                                     | Keyboard focus outline               |
| `--newt-text-primary`                              | `#ffffff`                                     | Headings, primary text               |
| `--newt-text-secondary`                            | `#c5c6ca`                                     | Body text                            |
| `--newt-text-muted`                                | `#abacb2`                                     | Captions, placeholders               |
| `--newt-text-danger`                               | `#ffa09b`                                     | Error text and error edges           |
| `--newt-text-brand`                                | `#94a8ff`                                     | Brand colour drawn as text or line   |
| `--newt-brand`                                     | `#5865f2`                                     | Primary actions, links-as-buttons    |
| `--newt-online` / `--idle` / `--dnd` / `--offline` | `#23a55a` / `#f0b232` / `#f23f43` / `#80848e` | Presence states                      |
| `--newt-danger`                                    | `#d22d39`                                     | Destructive actions                  |
| `--newt-success`                                   | `#1d8749`                                     | Success button fill under white text |

If Discord changes a brand color, update only this table and `:root` — never
chase down hardcoded hex values across components.

## 4. Anatomy of a component

Every component file/section includes, in order:

1. **Markup** — semantic HTML, ARIA roles where the native element doesn't
   imply them (e.g. `role="dialog"` + `aria-modal="true"` for modals). Do not
   give a repeated element a live role: a presence dot has no role, because a
   member list would become a list of live regions.
2. **Styles** — scoped under the `.newt-<name>` root class, using only
   `--newt-*` tokens for color/spacing/radius/motion.
3. **Behavior (optional)** — vanilla JS attached via `data-newt-*` attributes,
   not inline `onclick`. Keep JS framework-agnostic; React wrappers are a thin
   layer on top.
4. **States** — hover, focus-visible, active, disabled, and any relevant
   semantic state (online/idle/dnd, success/error) must all be styled.
5. **A preview block** for the docs channel-style page (`index.html`), placed
   under the matching `#section-id` and wrapped in a `.msg` "message" card so
   it renders consistently with the rest of the docs.

## 5. Accessibility checklist (required for every component)

- [ ] Color contrast of text against its background meets WCAG AA (4.5:1 for
      body text, 3:1 for large text). The muted text (`#abacb2` on
      `#36373e`, about 5.2:1) is the floor for body copy: never go below it.
- [ ] All interactive elements are reachable via `Tab` and have a visible
      focus style in `--newt-focus-ring`. Text controls (input, textarea,
      select trigger) draw a 2px outline inset by 2px
      (`outline-offset: -2px`). Buttons and selection controls draw a 2px
      outline outside the edge (`outline-offset: 2px`), as
      `.newt-btn:focus-visible` does.
- [ ] Icon-only controls have `aria-label` or visually-hidden text.
- [ ] Status/presence indicators expose state in words, not color alone:
      visually hidden text inside the dot (`label` on `StatusDot`,
      `.newt-status__label` in HTML) or the state written beside it. They
      never carry `role="status"`, which makes every row a live region.
- [ ] Animations respect `prefers-reduced-motion: reduce`.
- [ ] Modals trap focus and close on `Escape`; toasts are `role="status"` /
      `aria-live="polite"` (a danger toast is assertive) and never trap focus.

## 5b. Direction (RTL)

Every component is written with CSS logical properties, so a right-to-left tree
needs only a `dir` attribute. Physical spellings — `margin-left`, `left:`,
`ml-2`, `text-left` — must not appear in a component.

| Physical                   | Logical                         |
| -------------------------- | ------------------------------- |
| `margin-left` / `-right`   | `margin-inline-start` / `-end`  |
| `padding-left` / `-right`  | `padding-inline-start` / `-end` |
| `border-left` / `-right`   | `border-inline-start` / `-end`  |
| `left:` / `right:`         | `inset-inline-start` / `-end`   |
| `border-top-left-radius`   | `border-start-start-radius`     |
| `text-align: left`         | `text-align: start`             |
| `ml/mr/pl/pr-*`            | `ms/me/ps/pe-*`                 |
| `left-*` / `right-*`       | `start-*` / `end-*`             |
| `rounded-l                 | r                               | tl  | tr  | bl  | br-*` | `rounded-s | e   | ss  | se  | es  | ee-*` |
| `text-left` / `text-right` | `text-start` / `text-end`       |

The sign of a sideways transform is the one thing CSS cannot express logically,
so `tokens.css` carries `--newt-dir` (`1`, and `-1` under `[dir="rtl"]`):

```css
transform: translateX(calc(var(--newt-dir) * 16px));
```

Directional glyphs mirror with `rtl:-scale-x-100`; a clock or a checkmark does
not. `newtui migrate rtl` converts components installed before this change.

## 6. Motion rules

Components may use transitions and animations. Every duration comes from a
`--newt-duration-*` token and every timing function from a `--newt-ease-*`
token. Every transition and animation stops under
`@media (prefers-reduced-motion: reduce)` (`motion-reduce:` in React and Vue).

- Use only the `--newt-duration-*` and `--newt-ease-*` tokens in `transition`,
  `animation`, and `@keyframes` timing. Turn each one off under
  `prefers-reduced-motion: reduce`.
- Hover/active/focus states must be distinguishable purely by their resting
  appearance — e.g. a filled background, a border, or a shape change (the idle
  crescent and DND bar on `.newt-status__dot` are good examples: state is
  encoded in the shape, not motion).
- "Live" indicators (typing, in-progress, streaming) carry a marker that
  reads without motion (icon, dot, label text). A pulse or a moving dot may
  play on top of it, but it stops under `prefers-reduced-motion: reduce`.
- If a future component seems to need motion to communicate state, prefer an
  additional visual cue (icon, badge, label) instead.

## 7. Current component inventory

| Component             | Root class                                                                                                            | Notes                                                                      |
| --------------------- | --------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| Button                | `.newt-btn`                                                                                                           | 5 intents; xs/sm/md/message/lg/icon sizes; loading; full width             |
| Badge                 | `.newt-badge`                                                                                                         | brand/success/warning/danger, optional `--dot`                             |
| Status indicator      | `.newt-status` / `.newt-status__dot`                                                                                  | online/idle/dnd/offline/streaming, state encoded in shape not motion       |
| Avatar                | `.newt-avatar`                                                                                                        | xs/sm/md/default/lg sizes                                                  |
| Embed                 | `.newt-embed`                                                                                                         | Discord message embed card                                                 |
| Card                  | `.newt-card`                                                                                                          | generic panel                                                              |
| Form fields           | `.newt-field`, `.newt-input`, `.newt-input-group`, `.newt-textarea`, `.newt-select`, `.newt-switch`, `.newt-checkbox` | sm/md sizes; leading/trailing slots; field wires label, help and error ids |
| Slash command tag     | `.newt-command`                                                                                                       | inline `/command` token                                                    |
| Tabs                  | `.newt-tabs` / `.newt-tab`                                                                                            | pill tab group                                                             |
| Tooltip               | `.newt-tooltip`                                                                                                       | hover bubble                                                               |
| Modal                 | `.newt-modal-overlay` / `.newt-modal`                                                                                 | dialog, requires focus trap in JS layer                                    |
| Toast                 | `.newt-toast`                                                                                                         | info, success, warning and danger variants                                 |
| Code block            | `.newt-code`                                                                                                          | syntax token classes `.tok-*`                                              |
| Expressions picker    | `.newt-expressions-picker`                                                                                            | searchable emoji, sticker and GIF dialog                                   |
| Slider                | `.newt-slider`                                                                                                        | range control with fill, grabber and marks                                 |
| Pin input             | `.newt-pin`                                                                                                           | one-character boxes for a short code                                       |
| Tag input             | `.newt-tag-input`                                                                                                     | text field that keeps entries as chips                                     |
| Number input          | `.newt-number`                                                                                                        | number field with stepper buttons                                          |
| Color picker          | `.newt-color-picker`                                                                                                  | swatch palette with a custom colour tile                                   |
| Accordion             | `.newt-accordion`                                                                                                     | native `<details>` sections, one open at a time                            |
| Breadcrumb            | `.newt-breadcrumb`                                                                                                    | `<nav>` trail, last item `aria-current="page"`                             |
| Stepper               | `.newt-stepper`                                                                                                       | ordered steps, `--complete` / `--current` states                           |
| Popover               | `.newt-popover`                                                                                                       | panel anchored to its trigger, `hidden` when closed                        |
| Drawer                | `.newt-drawer`                                                                                                        | native `<dialog>` side panel, open with `showModal()`                      |
| Command palette       | `.newt-command-palette`                                                                                               | `<dialog>` with a combobox over a filtered listbox                         |
| Alert                 | `.newt-alert`                                                                                                         | inline notice, `--info` / `--success` / `--warning` / `--danger`           |
| Avatar group          | `.newt-avatar-group`                                                                                                  | overlapped avatars with a `+N` chip                                        |
| Table                 | `.newt-table-wrap` / `.newt-table`                                                                                    | native table, `aria-sort` headings, `aria-selected` rows                   |
| Tree                  | `.newt-tree`                                                                                                          | flat `role="tree"` rows with `aria-level`                                  |
| Calendar              | `.newt-calendar`                                                                                                      | month `role="grid"`, dates as `YYYY-MM-DD`                                 |
| User panel            | `.newt-user-panel`                                                                                                    | signed-in user strip, `aria-pressed` toggle buttons                        |
| Side nav              | `.newt-side-nav`                                                                                                      | grouped `<nav>` links, `aria-current="page"`                               |
| Audit log             | `.newt-audit-log`                                                                                                     | entries as `<details>`, kind `--create` / `--update` / `--delete`          |
| Reaction pill         | `.newt-reaction`                                                                                                      | clickable, `--active` state, `aria-pressed`                                |
| Reply preview         | `.newt-reply`                                                                                                         | "replying to" bar above a message                                          |
| Typing indicator      | `.newt-typing`                                                                                                        | three dots that bounce, still under reduced motion; `aria-label`           |
| Progress bar          | `.newt-progress` / `.newt-progress__fill`                                                                             | success/danger fill modifiers                                              |
| Member list row       | `.newt-member`                                                                                                        | presence dot + role tag                                                    |
| Role tag              | `.newt-role-tag`                                                                                                      | colored dot + label                                                        |
| Divider               | `.newt-divider`                                                                                                       | labeled section divider (date separators, group headers)                   |
| Text display          | `.newt-text-display`                                                                                                  | message text with kept line breaks and markdown sizes                      |
| Mention chip          | `.newt-mention`                                                                                                       | user/channel/role variants                                                 |
| Spoiler               | `.newt-spoiler`                                                                                                       | click-to-reveal text block                                                 |
| Voice channel row     | `.newt-voice-channel`                                                                                                 | nested member rows with mic/headset icons                                  |
| Attachment card       | `.newt-attachment`                                                                                                    | file icon + name + size + download                                         |
| Timeline              | `.newt-timeline`                                                                                                      | vertical event log, dot variants match status colors                       |
| Permission row        | `.newt-permission`                                                                                                    | deny/inherit/allow three-state group                                       |
| Token field           | `.newt-token-field`                                                                                                   | masked input wrapper (pairs with `.newt-input`)                            |
| Dropdown menu         | `.newt-dropdown`                                                                                                      | icon + label + description menu items                                      |
| Skeleton loader       | `.newt-skeleton`                                                                                                      | flat placeholder block, text/avatar/title variants                         |
| Empty state           | `.newt-empty-state`                                                                                                   | icon + title + description pattern                                         |
| Context menu          | `.newt-context-menu`                                                                                                  | right-click style action menu, supports `--danger` items                   |
| Server banner         | `.newt-server-banner`                                                                                                 | icon + name + live member counts + join button                             |
| Keyboard shortcut tag | `.newt-kbd`                                                                                                           | key-cap style tag for shortcuts                                            |
| Cooldown bar          | `.newt-cooldown`                                                                                                      | rate-limit/cooldown progress variant, idle→ready color shift               |
| Pagination            | `.newt-pagination` / `.newt-load-more`                                                                                | page-number controls and "load more" divider                               |
| Stage banner          | `.newt-stage-banner`                                                                                                  | thin announcement bar, optional `--dismissible`                            |
| Scrollbar utility     | `.newt-scrollbar`                                                                                                     | any scroll container; `--overlay` draws the thumb, `--auto-hide`           |
| Channel topic bar     | `.newt-channel-topic`                                                                                                 | channel name + topic description header                                    |
| Notification badge    | `.newt-notif-badge`                                                                                                   | count bubble or unread dot, positioned on parent                           |
| User profile popout   | `.newt-profile`                                                                                                       | floating card with banner, avatar, bio, role tags                          |
| Message group         | `.newt-message-group`                                                                                                 | full composed message — avatar, header, content, reactions                 |
| Select menu           | `.newt-select-menu`                                                                                                   | Discord-style option picker with search and selected-state                 |
| Bot command card      | `.newt-command-card`                                                                                                  | command name, description, typed options list                              |

## 8. Worked example: adding a new component

Walkthrough for adding a **"Channel Topic Bar"** component (the thin header
showing a channel's name and topic description, e.g. for a bot's dashboard
that mirrors a Discord channel view).

**Step 1 — Confirm it doesn't already exist.** Check `index.html` section IDs
and `packages/cli/registry/html/components/` for `.newt-channel-topic*`. Not found → proceed.

**Step 2 — Pick the root class.** `.newt-channel-topic`. Sub-elements:
`.newt-channel-topic__icon`, `.newt-channel-topic__name`,
`.newt-channel-topic__divider`, `.newt-channel-topic__desc`. No state
modifiers needed for a v1.

**Step 3 — Write styles using only tokens. This bar needs no motion; if a
component does, follow §6:**

```css
.newt-channel-topic {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  border-bottom: 1px solid var(--newt-border);
  font-size: 14px;
}
.newt-channel-topic__icon {
  color: var(--newt-text-muted);
}
.newt-channel-topic__name {
  font-weight: 700;
  color: var(--newt-text-primary);
}
.newt-channel-topic__divider {
  width: 1px;
  height: 18px;
  background: var(--newt-border);
}
.newt-channel-topic__desc {
  color: var(--newt-text-muted);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
```

**Step 4 — Markup with accessibility:**

```html
<div class="newt-channel-topic">
  <span class="newt-channel-topic__icon" aria-hidden="true">#</span>
  <span class="newt-channel-topic__name">deploys</span>
  <span class="newt-channel-topic__divider"></span>
  <span class="newt-channel-topic__desc"
    >Automated deploy notifications from newt-trace</span
  >
</div>
```

**Step 5 — Add a docs preview.** In `index.html`, add a new
`<section class="component-section" id="channel-topic">` following the
existing pattern (numbered `.component-section__head` with title/class/
description, plus a `.component-section__body` containing a `.preview` with a
`.preview__copy` button and `.preview__content` wrapper around the markup
above), and add a matching `<a class="sidenav__link" href="#channel-topic">`
entry in the sidebar under the appropriate category group.

**Step 6 — Update the inventory table in §7** with the new component, and bump
the component count shown in the page header manifest and sidebar footer.

**Step 7 — Verify against the checklist in §5** before committing.

## 9. Framework wrappers

When porting a component to React/Vue/etc.:

- Keep the same class names — don't translate to CSS-in-JS or Tailwind unless
  explicitly asked. The point of newt/ui is that the CSS file is portable.
- Props should map to modifier classes (e.g. `variant="danger"` →
  `newt-btn--danger`), not introduce new visual logic.
- Default exports should render sensible content with no required props, per
  general artifact conventions — but document required props clearly in a
  comment block at the top of the file.

## 9b. Custom Elements (spike, `packages/elements`)

`packages/elements` is a private spike for rebuilding newt/ui as Custom Elements
(issue #140). Nothing consumes it and it is not released; the React, Vue and
HTML forms stay the source of truth. If you touch it, the conventions so far
(see `packages/elements/FINDINGS.md` for the reasoning and what is unproven):

- One element per file in `src/`, one build entry per element, tag `newt-<name>`
  (`newt-select-menu`), registered with `define()` so a double import is safe.
- Extend `NewtElement` (a `LitElement`), or `NewtFormElement` for a form
  control. Put the registry's own
  `packages/cli/registry/html/components/<name>.css` (imported with `?raw`) in
  `static styles` through `sheet()`, and render the same `.newt-*` classes. Do
  not fork the CSS.
- A component with no behaviour is a `defineStatic()` call (`src/static.ts`):
  attributes plus a template. Register it in `src/index.ts` and in the
  package's `exports`.
- Declare the API in `static properties` and give each field with `declare`,
  set in the constructor: a class field initialiser would overwrite Lit's
  accessor. Attributes are the API. An enum lists its `values` in the property
  declaration and is narrowed with `oneOf()`, never with an assertion.
- Anything a consumer might restyle gets a `part` name. Tokens inherit through
  the shadow root, so `--newt-*` needs no work.
- ARIA ID references (`aria-labelledby`, `aria-controls`) only work inside one
  shadow root. Keep the pair on the same side, or use `ariaLabelledByElements`
  with a text fallback, as `newt-modal` does.
- Never read a child element's class API while upgrading: the parent upgrades
  first. Read attributes (see `optionValue` in `select-menu.ts`).
- A form control implements `formValue()` and `validate()`; `NewtFormElement`
  pushes both to `ElementInternals` as soon as a property changes.
- Tests are jsdom (`pnpm --filter @newtui/elements test`) with stand-ins for
  `<dialog>` and form association, and `await` the render (`src/test-utils.ts`).
  They cover logic, not browser behaviour: check that in a real browser.

## 10. What not to do

- Don't introduce a second color system "for this one component."
- Don't use Discord's actual logo, wordmark, Clyde mascot, or any copyrighted
  Discord assets — newt/ui is _inspired by_ Discord's visual language (colors,
  spacing, component shapes), not a redistribution of its brand assets.
- Don't describe newt/ui or its components as "official," "Discord," or
  implying partnership/endorsement — use "Discord-inspired" or
  "Discord-styled" in all docs, READMEs, and marketing copy.
- Don't ship example/placeholder content (avatars, server names, usernames)
  that impersonates real Discord servers, bots, or users.
- Don't add a dependency to ship a component that can be done in plain
  CSS/JS — keep the "copy-paste, zero install" promise shadcn-style libraries
  are valued for.
- Don't skip the docs preview — an undocumented component doesn't exist as far
  as newt/ui's users (or other agents) are concerned.
