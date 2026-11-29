---
"newtui": minor
"@newtui/nuxt": minor
---

Every component takes a new colour palette in the dark and light themes, and the theme gains tokens for control heights, spacing, type weights, motion, focus ring and border strength. In an existing project, run `npx newtui tokens` to add the new tokens. It does not change a value your stylesheet already declares: to take the new palette, copy the colour values from `tokens.css`. `newtui add` and `newtui tokens <component>` now also report a missing `--height-newt-control-*` theme entry. The `@newtui/nuxt` module ships the new values itself.
