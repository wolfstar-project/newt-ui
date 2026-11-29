---
"newtui": minor
---

Restyle form fields: 40px and 32px inputs and selects with hover, focus, error and disabled states, leading and trailing accessories, help and error text wired to the control by the field, and a larger switch and checkbox. Error text and error edges use the new `--newt-text-danger` token, which keeps 4.5:1 contrast on every surface.

Breaking changes:

- `className` (`class` in Vue) on `Input` and `Select` now styles a wrapping box. `ref`, `style`, `data-*` and the other attributes still reach the inner `<input>` or `<select>`.
- The `size` prop of `Input` and `Select` is now the `sm` or `md` variant. The native `size` attribute is no longer available.
- Vue `controlClassName` is removed from `form-fields`.
- The HTML switch needs a native `<input type="checkbox" role="switch" class="newt-switch__input">` inside `.newt-switch`. `.newt-switch--on` is removed; the state comes from `:checked`.
- `Label` is 16px medium text in the primary colour, instead of 12px bold uppercase text in the secondary colour.
- A switch that is on is the brand colour instead of green.
- The text in an input, textarea and select is 16px instead of 14px.
- The radius of an input, textarea and select is 8px instead of 4px.
- A bare `<select class="newt-select">` shows no arrow. Wrap it in `.newt-select-group` with a `.newt-select-group__chevron` icon.
