---
"newtui": minor
---

`hidden` on `Input` or `Select` also hides the box on Tailwind v3, whose base styles let the box's `flex` win over `[hidden]`. A disabled `type="hidden"` input stays disabled, so it does not submit. Only a disabled control dims its box: a disabled button in `leading` or `trailing` no longer does.
