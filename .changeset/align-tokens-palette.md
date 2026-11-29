---
"newtui": minor
"@newtui/nuxt": minor
---

Every component takes a new colour palette in the dark and light themes, and the theme gains tokens for control heights, spacing, type weights, motion, focus ring and border strength. In an existing project, run `npx newtui tokens` to add the new tokens. That command does not change a value your stylesheet already declares: to take the new palette, copy the colour values from `tokens.css`. The `@newtui/nuxt` module ships the new values itself.
