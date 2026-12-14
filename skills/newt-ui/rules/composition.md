# Compose, do not invent

Anything outside the elements the package ships is a mistake worth catching in
review — a model will happily produce a component that looks right and shares
none of the structure, and it will drift from the rest of the system the first
time a token changes.

## Incorrect

```html
<!-- "a Discord-style message row" -->
<div style="display: flex; gap: 12px; padding: 8px 16px">
  <img src="ada.png" style="width: 40px; border-radius: 50%" alt="" />
  <div>
    <strong style="color: #f2f3f5">Ada</strong>
    <p style="color: #dbdee1">Deploy finished.</p>
  </div>
</div>
```

That is `newt-message-group` reimplemented with literals.

## Correct

Read the element's markup first:

```bash
npx newtui@latest view message-group
```

```html
<newt-message-group author="Ada">Deploy finished.</newt-message-group>
```

## Incorrect

```css
/* reaching inside the element */
newt-button button {
  background: rebeccapurple;
}
```

A selector does not cross a shadow root, so this does nothing.

## Correct

```css
.danger-zone {
  --newt-brand: var(--newt-danger);
}

newt-button::part(button) {
  text-transform: uppercase;
}
```

## When something is missing

Say what you looked for, what `newtui search` returned, and what you would
compose it from. Do not write a new library component; that is an issue, not an
edit.
