---
"@newtui/nuxt": major
---

The module now registers the `@newtui/elements` custom elements, loads their
tokens and types them in templates. It no longer auto-imports
`components/ui/**`, and the `prefix` and `componentDir` options are removed. The
Nuxt UI theme that was the `nuxt-ui-theme` registry item is now
`newt: { nuxtUi: true }` with `@newtui/nuxt/nuxt-ui`.
