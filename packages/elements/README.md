# @newtui/elements (spike)

A private spike for [wolfstar-project/newt-ui#140](https://github.com/wolfstar-project/newt-ui/issues/140):
newt/ui components as Custom Elements built on Lit. **Not published and not used by any other
package.** Read [`FINDINGS.md`](./FINDINGS.md) before building on it.

```html
<script type="module">
  import "@newtui/elements/button"
  import "@newtui/elements/modal"
  import "@newtui/elements/select-menu"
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

The `--newt-*` tokens (`packages/cli/registry/html/tokens.css`) must be on the
page; they inherit through the shadow roots.

```bash
pnpm --filter @newtui/elements test       # jsdom
pnpm --filter @newtui/elements typecheck
pnpm --filter @newtui/elements build
```
