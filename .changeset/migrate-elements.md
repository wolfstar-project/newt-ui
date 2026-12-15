---
"newtui": minor
---

`newtui migrate elements` rewrites uses of the registry's React and Vue components into `<newt-*>` elements for the 30 components that are a single tag (`Button`, `Badge`, `ActionRow`, `Divider`, …): it swaps the import for `@newtui/elements/<name>`, renames props the element spells differently, and checks the rest against the element's attributes. Components made of parts (`Card`, menus, dialogs) and anything it cannot translate are left as written and listed for review. It is experimental: `@newtui/elements` is not published yet.
