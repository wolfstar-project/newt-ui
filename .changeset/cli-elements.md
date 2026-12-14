---
"newtui": major
---

The React and Vue components are gone: newt/ui now ships as custom elements in
`@newtui/elements`.

- `init` installs the package and imports the tokens; no source is copied and no
  `components.json` is written.
- `add` installs the package if needed and prints the imports.
- `diff`, `tokens`, `--registry` and third-party registries are removed.
- `migrate elements` rewrites uses of previously copied components.

Copies already in your project keep working. See the migration guide before you
upgrade.
