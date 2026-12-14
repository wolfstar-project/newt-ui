# Accessibility

The elements carry their own semantics. What breaks is almost always the markup
written around them.

## Incorrect

```html
<newt-button variant="icon">🔇</newt-button>
```

An icon-only control with no accessible name. A screen reader announces the
glyph, or nothing.

## Correct

```html
<newt-button variant="icon" label="Mute channel">🔇</newt-button>
```

## Incorrect

```html
<span style="color: var(--newt-online)">●</span>
```

State carried by colour alone.

## Correct

```html
<newt-status status="online" label="Online">
  <newt-avatar alt="Ada"></newt-avatar>
</newt-status>
```

## Incorrect

```html
<newt-input placeholder="Channel name"></newt-input>
```

A placeholder is not a label: it disappears on typing.

## Correct

```html
<newt-input label="Channel name" name="name"></newt-input>
```

## Still yours

- One `<h1>` per page, a `<main>`, and a heading order that does not skip.
- An `aria-live` region for data that changes while somebody is reading it —
  the elements do not know which of your updates matter.
- `lang` and `dir` on `<html>`.
- Never remove a focus ring: it is the only thing a keyboard user has.
