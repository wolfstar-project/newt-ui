---
"newtui": minor
---

Form field fixes: an `Input` with `type="hidden"` renders no box, and `hidden` on `Input` or `Select` hides the box too. Inside a `Field`, `Switch` and `Checkbox` take the id the `Label` points at. A control inside `<fieldset disabled>` is dimmed and takes no hover edge, as the HTML version is.
