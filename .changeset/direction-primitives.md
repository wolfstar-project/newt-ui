---
"newtui": minor
---

`DirectionProvider` now also sets the direction of the primitives under it: Radix `Direction.Provider` in React, Reka `ConfigProvider` in Vue. Inside an `rtl` provider, arrow keys follow the reading direction, so ArrowLeft moves to the next tab. `add direction` now installs `radix-ui` (React) or `reka-ui` (Vue).
