/*
 * A loading button (`newt-btn--loading`, with `aria-busy="true"`) stays
 * focusable, so focus does not jump away while it works, but it does not act:
 * a click, or the click that `Enter` and `Space` fire, is stopped before it
 * reaches the button's own listeners or submits its form. A link button with
 * `aria-disabled="true"` is stopped the same way.
 *
 * The listener runs in the capture phase on the document, so it also covers
 * buttons added to the page after the script ran.
 */
document.addEventListener(
  "click",
  (event) => {
    if (!(event.target instanceof Element)) return
    const button = event.target.closest(
      ".newt-btn--loading, .newt-btn[aria-disabled='true']"
    )
    if (!button) return
    event.preventDefault()
    event.stopImmediatePropagation()
  },
  true
)
