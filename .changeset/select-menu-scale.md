---
"newtui": minor
---

The select menu animates with the `scale` property instead of `transform`, so the animation no longer replaces a transform set on the panel. The React panel drops its exit animation class, which never played: Radix Select removes the panel at once on close.
