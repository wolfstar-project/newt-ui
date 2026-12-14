# Tokens, never literals

Every colour, radius, shadow, font and duration in a newt/ui interface is a
`--newt-*` custom property. A literal is the one way to end up with a component
that no longer follows the rest of the system — and it breaks the light palette,
which works by overriding the same names.

## The vocabulary

| Group     | Tokens                                                                                                                                                                                                                                                                                                      |
| --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Surfaces  | `--newt-bg-base`, `--newt-bg-surface`, `--newt-bg-elevated`, `--newt-bg-floating`, `--newt-bg-input`, `--newt-bg-hover`, `--newt-bg-active`                                                                                                                                                                 |
| Borders   | `--newt-border`, `--newt-border-subtle`, `--newt-border-strong`, `--newt-focus-ring`                                                                                                                                                                                                                        |
| Text      | `--newt-text-primary`, `--newt-text-secondary`, `--newt-text-message`, `--newt-text-muted`, `--newt-text-link`, `--newt-text-danger`, `--newt-text-brand`                                                                                                                                                   |
| Brand     | `--newt-brand`, `--newt-brand-hover`, `--newt-brand-active`                                                                                                                                                                                                                                                 |
| Status    | `--newt-online`, `--newt-success`, `--newt-idle`, `--newt-dnd`, `--newt-offline`, `--newt-streaming`, `--newt-danger`                                                                                                                                                                                       |
| Shape     | `--newt-radius-sm`, `--newt-radius-md`, `--newt-radius-lg`, `--newt-radius-xl`, `--newt-radius-full`                                                                                                                                                                                                        |
| Size      | `--newt-space-1` to `--newt-space-6`, `--newt-space-8`, `--newt-control-xs`, `--newt-control-sm`, `--newt-control-md`                                                                                                                                                                                       |
| Type      | `--newt-font-sans`, `--newt-font-mono`, `--newt-font-display`, `--newt-font-size-xs`, `--newt-font-size-sm`, `--newt-font-size-md`, `--newt-font-size-lg`, `--newt-line-height-tight`, `--newt-line-height-normal`, `--newt-font-weight-normal`, `--newt-font-weight-medium`, `--newt-font-weight-semibold` |
| Elevation | `--newt-shadow-elevation-low`, `--newt-shadow-elevation-high`                                                                                                                                                                                                                                               |
| Motion    | `--newt-duration-instant`, `--newt-duration-fast`, `--newt-duration-base`, `--newt-duration-slow`, `--newt-ease`, `--newt-ease-in`, `--newt-ease-out`, `--newt-ease-overlay`                                                                                                                                |

The Tailwind utilities are the same names: `bg-newt-brand`,
`text-newt-text-muted`, `border-newt-border`, `shadow-elevation-high`,
`duration-fast`, `ease-newt`, `h-newt-control-md`, `outline-newt-focus-ring`. Radii and the sans and mono stacks are read from
the tokens with an arbitrary value: `rounded-[var(--newt-radius-md)]`,
`font-[family-name:var(--newt-font-sans)]`. `rounded-md` and `font-sans`
follow the host app's scale instead.

## Incorrect

```tsx
<div className="rounded-[8px] bg-[#313338] p-4 text-[#b5bac1]">
  <span className="text-[#23a55a]">Online</span>
</div>
```

Three literals, one of which duplicates `--newt-online`. A project that switches
to the light palette gets a dark card with unreadable text.

## Correct

```tsx
<div className="rounded-[var(--newt-radius-md)] bg-newt-bg-elevated p-4 text-newt-text-secondary">
  <span className="text-newt-online">Online</span>
</div>
```

## Incorrect

```css
.channel-header {
  transition: background-color 150ms ease;
}
```

The duration and the easing are literal values, and nothing stops the
transition under reduced motion.

## Correct

```css
.channel-header {
  transition: background-color var(--newt-duration-base) var(--newt-ease-out);
}

.channel-header:hover {
  background: var(--newt-bg-hover);
}

@media (prefers-reduced-motion: reduce) {
  .channel-header {
    transition: none;
  }
}
```

If a value you need genuinely has no token, say so and propose the token. Do not
inline the value.

## Sides are logical, never physical

## Incorrect

```tsx
<div className="ml-2 border-l-2 pl-4 text-left">
```

Four physical utilities. The same interface under `dir="rtl"` puts the border on
the wrong side and the text against the wrong margin.

## Correct

```tsx
<div className="ms-2 border-s-2 ps-4 text-start">
```

The mapping is `ml→ms`, `mr→me`, `pl→ps`, `pr→pe`, `left-→start-`,
`right-→end-`, `border-l→border-s`, `rounded-l|tl|bl→rounded-s|ss|es`,
`text-left→text-start`. Anything already installed can be converted with
`npx newtui@latest migrate rtl`.

A transform that moves something sideways multiplies by `var(--newt-dir)`,
which is `1` normally and `-1` under `[dir="rtl"]`:

```tsx
<span className="translate-x-[calc(var(--newt-dir)*1rem)]" />
```
