---
"newtui": minor
---

`TooltipContent` no longer accepts `asChild` (`as-child` in Vue). It renders your label and the arrow, so `asChild` gave the primitive two children and threw when the tooltip opened.
