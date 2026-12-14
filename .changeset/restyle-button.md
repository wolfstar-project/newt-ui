---
"newtui": minor
---

`button` is restyled: `xs`, `sm` and `md` sizes with 24px, 32px and 40px minimum heights, a `loading` state with three dots that keeps the width and blocks clicks, `fullWidth`, a translucent `secondary` fill and quicker hover transitions. The `default` size is now `md`; replace `size="default"` with `size="md"`. The HTML flavour adds `newt-btn--xs`, `newt-btn--md`, `newt-btn--loading`, `newt-btn__dots`, `newt-btn--full` and `button.js`.

Breaking changes:

- A button with a text label is at least 60px wide at `xs` and `sm` and at least 100px wide at `md` and `lg`.
- The radius is 8px instead of 4px at the `sm`, `md`, `message` and `lg` sizes.
- The gap between an icon and the label is 4px instead of 8px.
- A `link` button is now as tall as its size, 40px at `md`, instead of its text height.
- A pressed button no longer moves down by half a pixel.
