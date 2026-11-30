---
"newtui": minor
---

The HTML tooltip gains `tooltip.js`: `Escape` hides an open bubble until the pointer leaves the wrapper or focus moves out of it. When keyboard focus opened the bubble, that `Escape` stops there and cancels its default, so a dialog behind it, a native `<dialog>` included, stays open until the next press. The bubble now shows for keyboard focus only (`:focus-visible`), so a click on the trigger no longer keeps it open after the pointer leaves.
