---
"newtui": minor
---

Restyle the tabs: the default `line` variant draws a 2px brand bar under the active tab over a 2px rail, and a new `variant="pill"` on `TabsList` fills the active tab with a pill instead. Hover brightens a label, keyboard focus draws a 2px `--newt-focus-ring` outline 2px outside the tab, and the bar and colours stop moving under reduced motion. A list that overflows scrolls sideways without a scrollbar, and a focused tab scrolls fully into view.

Breaking changes:

- The default look is the `line` variant: tabs no longer sit in a dark track with an elevated active tab.
- Tab labels are 14px medium instead of 13px, and `line` tabs sit 32px apart with 16px under the label.
- `TabsList` has 4px of padding and a matching negative margin, so a focus ring is never cut off; a `line` list fills its container.
- `TabsContent` sits 16px below the list instead of 8px.
- The HTML list uses `.newt-tabs--pill` for the pill variant, panels take `.newt-tab-panel`, and `tabs.js` now moves the tab order, follows the arrow keys, Home and End, and shows the panel a tab names in `aria-controls`.
- In Vue, `TabsList` passes on only the props you set, so the arrow keys wrap from the last tab to the first as they do in React.
- A checkbox option keeps an `aria-describedby` you pass, listing its ids before the description's, in React and Vue.
- The HTML registry now lists `checkbox-group`, so the HTML CLI copies its stylesheet, markup and script.
