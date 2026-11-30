---
"newtui": minor
---

Restyle the checkbox group: each option is the form-fields checkbox, a 20px box with a 1px edge that fills with the brand colour, and its tick draws itself in. A new `checked` prop on an option accepts `"indeterminate"`, which draws a dash and reads as mixed, so one option can stand for the others. Each description is now linked to its checkbox with `aria-describedby`.

Breaking changes:

- `checkbox-group` now depends on `form-fields`, and `add checkbox-group` installs it too.
- The box has a 1px edge and the input fill instead of a 2px muted outline, and the focus ring uses `--newt-focus-ring`.
- Labels are 14px medium text in the primary colour, instead of 15px regular text that turned primary only when checked.
- Descriptions are 12px with a 16px line, and options sit 12px apart instead of 8px.
- The accessible name of an option is its label alone; the description is no longer read as part of the name.
- The HTML check mark is a stroked tick with a dash path for the mixed state, and the label text has its own `.newt-checkgroup__label` element.
- The form-fields checkbox mark now draws in and out along its length, in HTML, React and Vue.
- Inside a `Field`, a select menu without a `label` takes its name from the field's `Label` instead of "Select an option".
- The HTML registry entry for `select-menu` now declares that it uses `form-fields`.
