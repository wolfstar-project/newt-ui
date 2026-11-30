---
"newtui": minor
---

The React `button` passes the caller's `onClick` through unchanged unless it must stop a click, so a Next.js Server Component can render `<Button>` and call `buttonVariants`. A `loading` button, or a disabled `as` router component, sets its own click handler, so render it from a Client Component.
