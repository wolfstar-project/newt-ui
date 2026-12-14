---
"newtui": patch
---

The `nuxt-ui-theme` item follows the restyled newt/ui tooltip and the readable error text.

- `UTooltip` floats on `--newt-bg-floating` with `--newt-text-primary` text, a `--newt-border-subtle` edge and an 8px corner, the same as the newt/ui tooltip. Before, it was a near-black bubble in both themes.
- Error text uses `--newt-text-danger` instead of `--newt-danger`: the `UFormField` error message and required mark, and the `outline`, `soft`, `subtle`, `ghost` and `link` buttons and the `outline`, `soft` and `subtle` badges and alerts in the `error` colour. Filled error controls and error edges keep `--newt-danger`.
- `--ui-text-inverted` points at `--newt-on-accent` instead of a literal white.
