/*
 * Escape hides an open tooltip without moving the pointer or focus
 * (WCAG 1.4.13). The tooltip stays hidden until the pointer leaves its
 * `.newt-tooltip` wrapper or focus moves out of it; then hover and focus
 * show it again as before.
 *
 * Hidden means `data-dismissed` on the wrapper, which `tooltip.css` reads.
 * When focus opened the tooltip, the Escape stops there, so a dialog behind
 * it stays open until the next press. When only the pointer opened it, the
 * Escape goes on to whatever holds focus.
 *
 * The listeners sit on the document, so they also cover tooltips added to
 * the page after the script ran.
 */

/* A block, so the script can be included twice without redeclaring. */
{
  const wrapperOf = (node) =>
    node instanceof Element ? node.closest(".newt-tooltip") : null

  /* The wrapper under the pointer, or `null`. */
  let hovered = null

  document.addEventListener("pointerover", (event) => {
    hovered = wrapperOf(event.target)
  })

  document.addEventListener("pointerout", (event) => {
    const from = wrapperOf(event.target)
    const to = wrapperOf(event.relatedTarget)
    if (from === null || from === to) return
    from.removeAttribute("data-dismissed")
    if (hovered === from) hovered = to
  })

  document.addEventListener("focusout", (event) => {
    const from = wrapperOf(event.target)
    if (from === null || from.contains(event.relatedTarget)) return
    from.removeAttribute("data-dismissed")
  })

  document.addEventListener(
    "keydown",
    (event) => {
      if (event.key !== "Escape") return
      const focused = wrapperOf(document.activeElement)
      const open = [focused, hovered].filter(
        (wrapper) => wrapper !== null && !wrapper.hasAttribute("data-dismissed")
      )
      if (open.length === 0) return
      for (const wrapper of open) wrapper.setAttribute("data-dismissed", "")
      if (focused !== null && open.includes(focused)) event.stopPropagation()
    },
    true
  )
}
