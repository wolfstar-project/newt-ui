---
"newtui": patch
---

The Vue `Input`, `Select` and `Textarea` take `hidden` as a prop. The box follows a change to `:hidden`, which Vue's non-reactive attributes object missed. `Textarea` also adds the `hidden` class, so it hides on Tailwind v3.
