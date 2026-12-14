/**
 * Writes `content/docs/components/<name>.mdx` for every registry item that has
 * a demo. A page is its meta description, the live demo, the install lines and
 * the API read from the manifest; the accessibility notes live here. Existing
 * pages are left alone unless `--force` is passed.
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs"
import { dirname, join, resolve } from "node:path"
import { fileURLToPath } from "node:url"

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..")
const metaDir = resolve(root, "../www/registry/meta")
const outDir = join(root, "content/docs/components")
const force = process.argv.includes("--force")

const FORM =
  "It is form-associated: its `name` and value are submitted with the surrounding form, `required` blocks submission, and a reset restores the first value. Give it a `label`, which is the control's accessible name."
const MENU =
  "The entries are menu items in one menu: arrow keys, Home, End and typing move focus, Enter and Space select, and Escape closes and returns focus to the trigger. Put a focusable element with a text name in the `trigger` slot."
const DIALOG =
  "It is a native modal `<dialog>`: focus stays inside, the page behind is inert, and Escape closes it and returns focus. Name it with its title."

const accessibility = {
  accordion:
    "Each heading is a button that exposes whether its panel is expanded.",
  "app-launcher":
    "When modal, it behaves as a dialog and makes the rest of the page inert. The search field and every app have text names.",
  button:
    "It renders a real `<button>`. An icon-only button needs an `aria-label`. A loading button keeps its label as its name and sets `aria-busy`.",
  calendar: `Days are moved between with the arrow keys. ${FORM}`,
  "channel-info":
    "When modal, it behaves as a dialog and makes the rest of the page inert.",
  "checkbox-group": `The group is named by \`label\`. ${FORM}`,
  "color-picker": FORM,
  "command-palette":
    "A native modal dialog with a combobox: arrow keys move through the results while focus stays in the search field, Enter selects and Escape closes.",
  "context-menu": MENU,
  drawer: DIALOG,
  dropdown: MENU,
  "entity-select": FORM,
  "expressions-picker":
    "The panel is a native modal dialog with a searchable grid that the arrow keys move through.",
  "file-upload": FORM,
  "form-fields": `Labels, help text and errors are rendered in the same tree as their control. ${FORM}`,
  modal: DIALOG,
  "number-input": FORM,
  pagination:
    "It is a navigation landmark named by `label`, and the current page is marked.",
  permission: FORM,
  "pin-input": FORM,
  popover:
    "The trigger reports whether the panel is open. Escape and a click outside close it.",
  radio: `Arrow keys, Home and End move and select, and the group is one tab stop. ${FORM}`,
  "select-menu": `A combobox and listbox: arrow keys move, Enter selects, Escape closes. ${FORM}`,
  slider: FORM,
  spoiler:
    "The hidden text is not announced until it is revealed with a click, Enter or Space.",
  tabs: "Arrow keys, Home and End move and select. Each panel is labelled by its tab.",
  "tag-input": `Each tag has its own named remove button. ${FORM}`,
  toast:
    "A `danger` toast is announced at once as an alert; the others politely as a status. The timer pauses while the toast is hovered or focused.",
  "token-field": `The value stays masked until it is revealed. ${FORM}`,
  tooltip:
    "It shows on hover and keyboard focus, Escape dismisses it, and the trigger gets the text as its accessible description. The trigger must be focusable.",
  tree: "Arrow keys move between items and open or close branches; Home and End jump to the first and last.",
}

const DEFAULT_NOTE =
  "The element adds no behaviour of its own. Keep interactive content focusable and named, and do not let colour alone carry meaning."

const yaml = (value) => JSON.stringify(value)

function page(meta) {
  return `---
title: ${yaml(meta.title)}
description: ${yaml(meta.description)}
---

<ComponentPreview name="${meta.name}"${meta.type === "registry:block" ? ' size="full"' : ""} />

## Installation

<Installation name="${meta.name}" />

## API reference

<ElementApi name="${meta.name}" />

## Accessibility

${accessibility[meta.name] ?? DEFAULT_NOTE}

## Tokens

<TokensNote name="${meta.name}" />
`
}

let written = 0
for (const file of readdirSync(metaDir).toSorted()) {
  if (!file.endsWith(".json")) continue
  const meta = JSON.parse(readFileSync(join(metaDir, file), "utf8"))
  const target = join(outDir, `${meta.name}.mdx`)
  if (!existsSync(join(root, "demos", `${meta.name}.html`))) continue
  if (existsSync(target) && !force) continue
  writeFileSync(target, page(meta))
  written += 1
}

console.log(`wrote ${written} pages`)
