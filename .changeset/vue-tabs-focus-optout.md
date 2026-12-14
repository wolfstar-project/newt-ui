---
"newtui": minor
---

In Vue, `preventDefault()` in your own `@focus` handler on `TabsTrigger` now stops the list from scrolling the tab into view, as it does in React. A focus event cannot be cancelled, so the trigger records the call itself.
