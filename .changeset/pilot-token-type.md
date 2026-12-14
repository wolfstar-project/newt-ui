---
"newtui": minor
---

`button`, `form-fields`, `select-menu`, `checkbox-group`, `tabs`, `modal`, `tooltip` and `toast` read their font weights, font sizes and line heights from the `--newt-*` tokens or fixed pixel values, instead of the host app's Tailwind scale. A project that changes `fontWeight`, `fontSize` or `lineHeight` in its Tailwind theme no longer changes these components.
