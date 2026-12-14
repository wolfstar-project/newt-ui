# Customising newt/ui

## Override a token, not a component

The library's whole surface is `--newt-*` custom properties. Changing one
reaches every element that reads it at once.

```css
:root {
  --newt-brand: #7a5af8;
  --newt-brand-hover: #6b4ce0;
  --newt-brand-active: #5a3fc0;
}
```

Scoping it to a subtree changes only that subtree:

```css
.support-panel {
  --newt-brand: var(--newt-online);
}
```

## Restyle one element from outside

Each element draws itself in a shadow root. Tokens are inherited through it, and
every element names parts for the rest:

```css
newt-button::part(button) {
  text-transform: uppercase;
}
```

## The light palette

A light surface set ships alongside the dark one and is opt-in. It overrides the
same token names, which is why no component has to know a palette changed.

```html
<html data-newt-theme="light"></html>
```

`.newt-light` on any wrapper does the same for a subtree. Set `color-scheme`
alongside it so form controls and scrollbars follow.

## A preset is the short way to the same place

`newtui apply --preset nt1.…` writes the brand hue, the base colour of the
surfaces, the radius scale, the body and heading fonts, the shadows, the
surface mode and the direction as one block of `--newt-*` overrides after the
tokens. It is the same override you would write by hand — the builder at
<https://newtui.dev/create> just spares you the arithmetic on the hover and
active steps. Editing that block afterwards is fine; it is your file.

## Rendered markdown

Markdown a renderer produced goes inside `<newt-typeset>`, which styles the
markup from outside. A chat message in chat markdown — `<@id>`, `<t:…>`,
`||spoiler||`, `-#` — goes through `<newt-markdown>`.

## Adding a token

If a value has no token, add the token rather than the value. In this
repository that means editing `packages/cli/registry/html/tokens.css`. In a
consumer project it means declaring your own custom property, not a literal at
the point of use.
