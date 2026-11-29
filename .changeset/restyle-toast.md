---
"newtui": minor
---

Restyle the toast: it floats on `--newt-bg-floating` with a 1px `--newt-border-subtle` edge, a 12px corner, 12px of padding and the high elevation shadow, and it is never wider than 280px. It fades in and slides from the inline-end edge, mirrored in a right-to-left page, and plays that backwards when it leaves. Neither moves under reduced motion. A swipe still works while the toast slides in.

Breaking changes:

- `variant` is `info`, `success`, `warning` or `danger`. The `error` variant is renamed `danger`, with no alias.
- The icon is a coloured glyph with no filled circle behind it: `--newt-text-link` for info, `--newt-online` for success, `--newt-idle` for warning and `--newt-text-danger` for danger.
- A `danger` toast is announced as `foreground`, which interrupts a screen reader; the other variants stay `background`. `type` still overrides this.
- The title is 14px medium instead of 14px semibold, the description is 14px instead of 13px, and both have an 18px line height.
- Long text wraps inside the toast, and a long word breaks anywhere instead of overflowing.
- `ToastClose` renders the secondary icon `Button` with a cross instead of a bare `×`, so the toast component now depends on `button`. With `asChild`, it puts the close behaviour on your own element.
- The viewport keeps 8px between toasts instead of 12px.
- A `long` example shows a toast with long text.
- In HTML, `.newt-toast--error` is renamed `.newt-toast--danger`, and `.newt-toast--info` and `.newt-toast--warning` are added. New parts: `.newt-toast__content`, `.newt-toast__action`, `.newt-toast__close`, `.newt-toast-viewport` and `.newt-toast-viewport--inline`.
- In HTML, `showToast` puts each toast in a fixed viewport at the bottom inline-end corner, adds a close control, takes a `duration` (0 keeps the toast), pauses while the pointer is over the toast or focus is inside it, and closes on Escape. A danger toast is a `role="alert"`. A closing toast is `inert` until its exit animation ends. The title and the description are written as text, not HTML.
- The HTML registry lists `button` as a dependency of `toast`, so the HTML CLI copies the button files with it.
