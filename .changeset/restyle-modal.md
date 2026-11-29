---
"newtui": minor
---

Restyle the modal: the panel floats on `--newt-bg-floating` with a 1px `--newt-border-subtle` edge, a 12px corner and the high elevation shadow, and a new `size` prop on `ModalContent` sets its maximum width. The panel fades and scales up from 0.95 when it opens and plays that backwards when it closes, the overlay fades with it, and neither moves under reduced motion. The header and the footer keep their size, and the body scrolls when the panel reaches the viewport height.

Breaking changes:

- `ModalContent` takes `size`: `sm` (400px), `md` (480px, the default) or `lg` (680px). The default modal is 480px wide instead of 440px.
- The panel keeps a 24px margin to the viewport on every side, instead of a 90% maximum width, and it is never taller than the viewport less that margin.
- The panel surface is `--newt-bg-floating` instead of `--newt-bg-elevated`, and it has a 1px `--newt-border-subtle` edge.
- The header, the body and the footer share a 24px inset instead of 16px, with 16px under the footer.
- The footer has no `--newt-bg-surface` band any more, and its actions wrap onto a second line when they do not fit.
- The body and the description are 16px instead of 14px.
- `ModalBody` scrolls on its own. A `<form>` child of the panel lays out as `display: contents`, so a form around the body and the footer keeps that with no class; another wrapper makes the whole panel scroll instead, and nothing is cut off.
- The panel is centred with `inset-0` and `m-auto` instead of a translate, so a `className` that positions it with a transform no longer fights the centring.
- `modalContentVariants` and the `ModalSize` and `ModalContentProps` types are exported in React; `modalContentVariants` and `ModalSize` in Vue.
- In HTML, `.newt-modal--sm`, `--md` and `--lg` set the size, the title and description take `.newt-modal__title` and `.newt-modal__description`, and `.newt-modal__close` with `.newt-modal__header--dismissable` places a close control, and the title is `role="heading"` at level 2. `modal.js` sets `data-state` on the overlay and the dialog; on close it makes the overlay `inert`, returns focus at once, and removes the overlay when its close animation ends.
- The HTML registry lists `button` as a dependency of `modal`, so the HTML CLI copies the button files with it.
