---
"newtui": minor
---

Restyle the select menu: the trigger is the same 40px or 32px box as the input, with the same hover, focus, invalid and disabled states, and the list fades in from 98% scale with 40px rows and a hover highlight. A new `size` prop picks the trigger height, and a new `invalid` prop gives it the error edge; inside a `Field`, the menu reads the field's `invalid` and help lines.

Breaking changes:

- `select-menu` now depends on `form-fields`, and `add select-menu` installs it too.
- The trigger is a fixed 40px tall, with 16px regular text and an 8px radius, instead of at least 36px with 14px medium text.
- The highlighted row has the hover background instead of the brand colour, so text in a custom row no longer needs `group-data-[highlighted]/item:text-newt-on-accent`.
- Rows are at least 40px tall with 16px labels, and the panel has 4px of padding instead of 6px.
- The HTML panel carries `data-state`, and `select-menu.js` hides it only when its closing animation ends.
- The chevron is 20px instead of 18px.
- The HTML trigger shows its focus ring on `:focus` instead of `:focus-visible`, so a mouse click also shows it, as on the input.
