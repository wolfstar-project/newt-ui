---
"newtui": minor
---

On Tailwind v3, `newtui add` and `newtui tokens <component>` now print the `minHeight` entries beside the `height` entries, and report them as missing when the config has only `height`. Without them, `min-h-newt-control-*` produces no CSS and buttons render too short.
