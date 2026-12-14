import { NewtElement } from "./base"

const adopted = new WeakMap<Document | ShadowRoot, Set<string>>()

/** Adds a stylesheet, once, to the document or shadow root `element` is in. */
export function adoptLight(element: Element, css: string) {
  const root = element.getRootNode()
  if (!(root instanceof Document || root instanceof ShadowRoot)) return
  const seen = adopted.get(root) ?? new Set<string>()
  adopted.set(root, seen)
  if (seen.has(css)) return
  seen.add(css)
  const style = document.createElement("style")
  style.textContent = css
  ;(root instanceof Document ? root.head : root).append(style)
}

/** A Lit element that styles its light DOM children instead of a shadow tree. */
export class NewtLightElement extends NewtElement {
  protected override createRenderRoot() {
    return this
  }
}
