/*
 * Each `[data-newt-modal]` overlay on the page is an open modal. While it is
 * open it owns the keyboard: focus moves to its first control (or the dialog
 * itself when it has none), Tab and Shift+Tab cycle inside it, and Escape, a
 * press of the overlay or a `[data-newt-modal-close]` control removes it and
 * hands focus back to the element that held it before.
 *
 * The overlay and the dialog carry `data-state="open"` or `"closed"`.
 * Closing lets go of the keyboard and returns focus at once, then plays the
 * close animation and removes the overlay when every animated part has ended.
 * With no animation (reduced motion, or a stylesheet without one) it goes at
 * once. A second close request while it is leaving does nothing.
 */

/* A block, so the script can be included twice without redeclaring. */
{
  const FOCUSABLE = [
    "a[href]",
    "area[href]",
    "button:not([disabled])",
    "input:not([disabled]):not([type='hidden'])",
    "select:not([disabled])",
    "textarea:not([disabled])",
    "iframe",
    "audio[controls]",
    "video[controls]",
    "[contenteditable]:not([contenteditable='false'])",
    "[tabindex]:not([tabindex='-1'])",
  ].join(",")

  const tabbablesIn = (container) =>
    [...container.querySelectorAll(FOCUSABLE)].filter((element) => {
      if (element.tabIndex < 0 || element.closest("[inert]")) return false
      const style = getComputedStyle(element)
      return style.visibility !== "hidden" && style.display !== "none"
    })

  document.querySelectorAll("[data-newt-modal]").forEach((overlay) => {
    const dialog = overlay.querySelector("[role='dialog']") ?? overlay
    const active = document.activeElement
    /* An `autofocus` control inside has focus already: keep it, and there is
     * no outside element to hand focus back to. */
    const inside = dialog.contains(active)
    const opener = inside ? null : active
    const parts = dialog === overlay ? [overlay] : [overlay, dialog]
    let closed = false

    parts.forEach((part) => {
      part.dataset.state = "open"
    })

    function animated(part) {
      const name = getComputedStyle(part).animationName
      return Boolean(name) && name !== "none"
    }

    function close() {
      if (closed) return
      closed = true
      document.removeEventListener("keydown", onKeyDown)
      parts.forEach((part) => {
        part.dataset.state = "closed"
      })
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus()
      const pending = new Set(parts.filter(animated))
      if (pending.size === 0) {
        overlay.remove()
        return
      }
      const settle = (event) => {
        pending.delete(event.target)
        if (pending.size > 0) return
        overlay.removeEventListener("animationend", settle)
        overlay.removeEventListener("animationcancel", settle)
        overlay.remove()
      }
      overlay.addEventListener("animationend", settle)
      overlay.addEventListener("animationcancel", settle)
    }

    function onKeyDown(event) {
      if (event.key === "Escape") {
        close()
        return
      }
      if (event.key !== "Tab") return
      const tabbables = tabbablesIn(dialog)
      const first = tabbables[0]
      const last = tabbables[tabbables.length - 1]
      const active = document.activeElement
      if (first === undefined) {
        event.preventDefault()
        dialog.focus()
        return
      }
      const inside = dialog.contains(active)
      if (
        event.shiftKey &&
        (!inside || active === first || active === dialog)
      ) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && (!inside || active === last)) {
        event.preventDefault()
        first.focus()
      }
    }

    overlay.addEventListener("click", (event) => {
      if (
        event.target === overlay ||
        event.target.closest("[data-newt-modal-close]")
      ) {
        close()
      }
    })
    document.addEventListener("keydown", onKeyDown)
    if (!inside) {
      const initial = tabbablesIn(dialog)[0] ?? dialog
      initial.focus()
    }
  })
}
