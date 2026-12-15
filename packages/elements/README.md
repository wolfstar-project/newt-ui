# @newtui/elements (spike)

A private spike for [wolfstar-project/newt-ui#140](https://github.com/wolfstar-project/newt-ui/issues/140):
newt/ui components as Custom Elements built on Lit. **Not published and not used by any other
package.** Read [`FINDINGS.md`](./FINDINGS.md) before building on it.

```html
<script type="module">
  import "@newtui/elements/button"
  import "@newtui/elements/modal"
  import "@newtui/elements/select-menu"
  import "@newtui/elements/badge"
</script>

<newt-button variant="danger" size="sm">Delete</newt-button>

<newt-modal label="Delete channel" size="sm">
  <h2 slot="title">Delete channel</h2>
  <p>This cannot be undone.</p>
  <newt-button slot="footer" data-newt-modal-close>Cancel</newt-button>
</newt-modal>

<form>
  <newt-select-menu name="region" required placeholder="Pick a region">
    <newt-option value="eu">Europe</newt-option>
    <newt-option value="us" disabled>US</newt-option>
  </newt-select-menu>
</form>
```

## Static components (Phase 2)

Script-free registry components share one factory, `defineStatic()` in
`src/static.ts`: the shadow tree is the registry's own markup, attributes pick
the modifier classes (`tone="success"` adds `newt-badge--success`, `dot` adds
`newt-badge--dot`), content goes through slots, and a `data-slot` wrapper hides
itself when its slot is empty. Inline components get a `display: contents` host, so
layout is the registry's; `card`, `divider`, `progress` and
`skeleton` are `display: block` and `notif-badge` is `inline-flex`, so they can
be sized and positioned from outside. Anything else is styled through `::part()`
(each element's inner node is `part="<name>"`).

| Element              | Attributes                                              | Slots                             |
| -------------------- | ------------------------------------------------------- | --------------------------------- |
| `<newt-avatar>`      | `size`: `xs` `sm` `md` `lg`                             | default (text or `<img>`)         |
| `<newt-badge>`       | `tone`: `brand` `success` `warning` `danger`; `dot`     | default                           |
| `<newt-card>`        |                                                         | `title`, `description`, default   |
| `<newt-divider>`     | `size`: `sm` `lg` `small` `large`; `no-line`            | default                           |
| `<newt-inline-code>` |                                                         | default                           |
| `<newt-kbd>`         |                                                         | default                           |
| `<newt-notif-badge>` | `kind`: `mention` `unread`                              | default                           |
| `<newt-progress>`    | `value` (0 to 100), `tone`: `success` `danger`, `label` |                                   |
| `<newt-role-tag>`    |                                                         | default (the dot follows `color`) |
| `<newt-skeleton>`    | `variant`: `text` `avatar` `title`                      |                                   |
| `<newt-typing>`      |                                                         | default                           |

The other 44 script-free components are not ported yet. See "Phase 2" in
[`FINDINGS.md`](./FINDINGS.md) for what the first 11 showed about them.

The `--newt-*` tokens (`packages/cli/registry/html/tokens.css`) must be on the
page; they inherit through the shadow roots.

```bash
pnpm --filter @newtui/elements test       # jsdom
pnpm --filter @newtui/elements typecheck
pnpm --filter @newtui/elements build
```
