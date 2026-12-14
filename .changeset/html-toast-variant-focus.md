---
"newtui": minor
---

`showToast` in `toast.js` reads an unknown `variant` as `success` for its class, role and icon alike, instead of mixing an info icon with a variant class no style matches. When a toast that holds focus closes, focus moves to the next open toast, or back to where it was, instead of falling to the page.
