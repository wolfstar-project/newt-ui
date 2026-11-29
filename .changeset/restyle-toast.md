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
- `ToastClose` is now the 32px secondary icon `Button` with a cross instead of a bare `×`.
- The toast now depends on the `button` registry item, so `add toast` installs the button too.
- With `asChild`, `ToastClose` puts the close behaviour and the default "Dismiss" name on your own element; an `aria-label` you give wins.
- The gap between toasts in the viewport is 8px instead of 12px.
- The focus ring of a toast and of the viewport uses `--newt-focus-ring` instead of `--newt-text-link`.
- A `long` example shows a toast with long text.
- In HTML, the class `.newt-toast--error` is now `.newt-toast--danger`.
- In HTML, `.newt-toast--info` and `.newt-toast--warning` are added, with the new parts `.newt-toast__content`, `.newt-toast__action`, `.newt-toast__close`, `.newt-toast-viewport` and `.newt-toast-viewport--inline`.
- In HTML, the live region is `.newt-toast__content` instead of `.newt-toast`, so the close control is not announced; a danger toast is still `role="alert"` and the others `role="status"`.
- In HTML, `showToast` now creates a fixed `.newt-toast-viewport` at the bottom inline-end corner and puts each toast in it, instead of appending the toast to `body`.
- In HTML, `showToast` adds a close control to each toast.
- In HTML, `showToast` accepts `duration`: 5000 by default, and 0, a negative number or `Infinity` keeps the toast open.
- In HTML, a toast pauses its timer while the pointer is over it or focus is inside it, and closes on Escape.
- In HTML, a closing toast is `inert` until its exit animation ends.
- In HTML, `showToast` writes the title and the description as text, not HTML.
- The HTML registry lists `button` as a dependency of `toast`, so the HTML CLI copies the button files with it.
