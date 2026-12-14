# @newtui/elements

[newt/ui](https://newtui.dev) as custom elements: Discord-inspired components
for chat-shaped interfaces, built on [Lit](https://lit.dev), usable from any
framework or none.

```bash
npm install @newtui/elements
```

```ts
import "@newtui/elements/tokens.css"
import "@newtui/elements" // every element
import "@newtui/elements/button" // or one entry at a time
```

```html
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

## Using them

- **Tokens.** The elements read the `--newt-*` custom properties from the page,
  so load `tokens.css` once. Dark is the default;
  `data-newt-theme="light"` switches.
- **Styling.** Each element draws itself in a shadow root. Override a token, or
  style a named part with `::part()`.
- **Forms.** Controls are form-associated: give them a `name`.
- **Server rendering.** The elements need the DOM: import them from code that
  runs in the browser.
- **API.** `custom-elements.json` in the package lists every attribute, event,
  slot and part, and each component has a page on
  [newtui.dev](https://newtui.dev/docs/components).
- **Types.** `@newtui/react-types`, `@newtui/vue-types` and
  `@newtui/svelte-types`.

For Nuxt, use `@newtui/nuxt`.

## Development

```bash
pnpm --filter @newtui/elements test       # jsdom
pnpm --filter @newtui/elements typecheck
pnpm --filter @newtui/elements build
```

[`FINDINGS.md`](./FINDINGS.md) records the decisions taken while porting the
components.

Part of an independent, community-built project that is not affiliated with
Discord Inc.
