---
"newtui": minor
"@newtui/nuxt": minor
---

`tokens.css` sets `--newt-dir: 1` on `[dir="ltr"]`, so a left-to-right subtree inside a right-to-left page moves its switch thumbs and slides forward again instead of inheriting `-1`.
