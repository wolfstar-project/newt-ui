---
"newtui": minor
---

`newtui migrate elements` rewrites uses of the registry's `Button` and `Badge` (React or Vue) into `<newt-button>` and `<newt-badge>`, swaps the import for `@newtui/elements/<name>`, and reports props the element cannot take. It is experimental: `@newtui/elements` is not published yet.
