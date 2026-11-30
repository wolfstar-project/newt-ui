/*
 * The direction a live demo renders in. The RTL toggle of a preview sets `dir`
 * on its frame, which is enough for the CSS. Radix and Reka read direction
 * from their own provider instead, so a menu's arrow keys, a select's
 * alignment or a tooltip's side would stay left to right. Each demo island
 * follows its frame with this and hands the value to that provider.
 */
export type DemoDirection = "ltr" | "rtl"

const directionOf = (element: Element): DemoDirection =>
  getComputedStyle(element).direction === "rtl" ? "rtl" : "ltr"

/**
 * Calls `onChange` with the direction of the preview frame around `anchor`
 * now and each time the frame's `dir` changes. Outside a frame it follows the
 * page. Returns the function that stops watching.
 */
export function watchDemoDirection(
  anchor: Element,
  onChange: (direction: DemoDirection) => void
): () => void {
  const source =
    anchor.closest("[data-demo-frame]") ?? anchor.ownerDocument.documentElement
  onChange(directionOf(source))
  const observer = new MutationObserver(() => onChange(directionOf(source)))
  observer.observe(source, { attributes: true, attributeFilter: ["dir"] })
  return () => observer.disconnect()
}
