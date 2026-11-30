/*
 * `showToast` puts a toast in the page's floating toast viewport (an in-flow
 * `.newt-toast-viewport--inline` one does not count), which it creates the
 * first time, and returns the toast element.
 *
 * - `variant` is `info`, `success` (the default), `warning` or `danger`.
 *   Any other value is read as `success`, for the class, the role and the
 *   icon alike. A danger toast is an alert, which a screen reader reads at once; the others
 *   are polite status messages. The role sits on the text, so the close
 *   control's name is not read with it.
 * - `duration` is the time in ms before it closes itself: 5000 by default.
 *   0, a negative number, or a value no timer can hold (`Infinity`, more
 *   than 2^31 - 1 ms) keeps it. The timer pauses while the pointer is over the toast or
 *   focus is inside it.
 * - The close control, and Escape while focus is inside, close it at once.
 *   If focus was inside, it moves to the close control of the next open
 *   toast (or the previous one), or back to the element that held it before
 *   it entered the toast.
 *
 * Closing sets `data-state="closed"` and makes the toast `inert`, then removes
 * it when its exit animation (`newt-toast-out`) ends. An enter animation it
 * cuts short does not count. With no exit animation (reduced motion, or a
 * stylesheet without one) it goes at once.
 */

const SVG_NS = "http://www.w3.org/2000/svg"
const EXIT_ANIMATION = "newt-toast-out"
/* The longest delay `setTimeout` accepts; a longer one fires at once. */
const MAX_DELAY = 2 ** 31 - 1
/* Where focus came from before it entered each toast. */
const RETURN_TARGETS = new WeakMap()

/* Each glyph on a 24px grid: the outline first, then the marks inside. */
const RING = "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18Z"
const ICONS = {
  info: [RING, "M12 11v5", "M12 8h.01"],
  success: [RING, "M8.5 12.5l2.5 2.5l4.5-5"],
  warning: ["M12 4L21 19.5H3Z", "M12 10v4", "M12 16.8h.01"],
  danger: [RING, "M9.5 9.5l5 5", "M14.5 9.5l-5 5"],
}
const CROSS = ["M7 7l10 10", "M17 7L7 17"]

function icon(paths) {
  const svg = document.createElementNS(SVG_NS, "svg")
  svg.setAttribute("viewBox", "0 0 24 24")
  svg.setAttribute("fill", "none")
  svg.setAttribute("stroke", "currentColor")
  svg.setAttribute("stroke-width", "2")
  svg.setAttribute("stroke-linecap", "round")
  svg.setAttribute("stroke-linejoin", "round")
  svg.setAttribute("focusable", "false")
  for (const d of paths) {
    const path = document.createElementNS(SVG_NS, "path")
    path.setAttribute("d", d)
    svg.append(path)
  }
  return svg
}

function element(tag, className, text) {
  const node = document.createElement(tag)
  node.className = className
  if (text !== undefined) node.textContent = text
  return node
}

function viewport() {
  const found = document.querySelector(
    ".newt-toast-viewport:not(.newt-toast-viewport--inline)"
  )
  if (found) return found
  const region = element("section", "newt-toast-viewport")
  region.setAttribute("role", "region")
  region.setAttribute("aria-label", "Notifications")
  document.body.append(region)
  return region
}

export function showToast({
  title,
  description,
  variant: requested = "success",
  duration = 5000,
}) {
  const variant = Object.hasOwn(ICONS, requested) ? requested : "success"
  const toast = element("div", `newt-toast newt-toast--${variant}`)
  toast.dataset.state = "open"
  const timed =
    Number.isFinite(duration) && duration > 0 && duration <= MAX_DELAY

  const glyph = element("div", "newt-toast__icon")
  glyph.setAttribute("aria-hidden", "true")
  glyph.append(icon(ICONS[variant]))

  const content = element("div", "newt-toast__content")
  if (variant === "danger") {
    content.setAttribute("role", "alert")
  } else {
    content.setAttribute("role", "status")
    content.setAttribute("aria-live", "polite")
  }
  content.append(element("div", "newt-toast__title", title))
  if (description) {
    content.append(element("div", "newt-toast__desc", description))
  }

  const close = element(
    "button",
    "newt-toast__close newt-btn newt-btn--secondary newt-btn--icon"
  )
  close.type = "button"
  close.setAttribute("aria-label", "Dismiss")
  close.append(icon(CROSS))

  toast.append(glyph, content, close)
  viewport().append(toast)

  let closed = false
  let timer
  let remaining = duration
  let startedAt = 0
  let hovered = false
  let focused = false
  /* The element focus came from when it entered the toast. */
  let returnTo = null

  /* Before the toast goes inert, give focus somewhere it can stay. */
  function releaseFocus() {
    if (!toast.contains(document.activeElement)) return
    const all = [...toast.parentElement.querySelectorAll(".newt-toast")]
    const at = all.indexOf(toast)
    const open = (other) => other.dataset.state === "open"
    const next =
      all.slice(at + 1).find(open) ?? all.slice(0, at).reverse().find(open)
    const target =
      next?.querySelector(".newt-toast__close") ??
      (returnTo?.isConnected ? returnTo : null)
    target?.focus()
  }

  function finish() {
    toast.removeEventListener("animationend", settle)
    toast.removeEventListener("animationcancel", settle)
    toast.remove()
  }

  /* Only the exit animation ends the toast; a cut-short enter one does not. */
  function settle(event) {
    if (event.target === toast && event.animationName === EXIT_ANIMATION) {
      finish()
    }
  }

  function dismiss() {
    if (closed) return
    closed = true
    clearTimeout(timer)
    releaseFocus()
    toast.dataset.state = "closed"
    toast.setAttribute("inert", "")
    if (getComputedStyle(toast).animationName !== EXIT_ANIMATION) {
      finish()
      return
    }
    toast.addEventListener("animationend", settle)
    toast.addEventListener("animationcancel", settle)
  }

  function start() {
    if (closed || !timed || hovered || focused) return
    clearTimeout(timer)
    startedAt = Date.now()
    timer = setTimeout(dismiss, remaining)
  }

  function pause() {
    if (timer === undefined) return
    clearTimeout(timer)
    timer = undefined
    remaining -= Date.now() - startedAt
  }

  toast.addEventListener("pointerenter", () => {
    hovered = true
    pause()
  })
  toast.addEventListener("pointerleave", () => {
    hovered = false
    start()
  })
  toast.addEventListener("focusin", (event) => {
    const from = event.relatedTarget
    if (!toast.contains(from)) {
      /*
       * Focus handed over from a closing toast keeps that toast's origin, so
       * closing several in a row still ends where the user started.
       */
      const previous = from?.closest?.(".newt-toast")
      returnTo = previous ? (RETURN_TARGETS.get(previous) ?? null) : from
      RETURN_TARGETS.set(toast, returnTo)
    }
    focused = true
    pause()
  })
  toast.addEventListener("focusout", (event) => {
    if (toast.contains(event.relatedTarget)) return
    focused = false
    start()
  })
  toast.addEventListener("keydown", (event) => {
    if (event.key === "Escape") dismiss()
  })
  close.addEventListener("click", dismiss)

  start()
  return toast
}
