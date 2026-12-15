import { html } from "lit"

import { defineStatic, rewrite } from "./static"

import css from "../../cli/registry/html/components/code-block.css?raw"

// The highlighted tokens are the element's own children.
const slotted = rewrite(css, [
  [".newt-code .tok-key", ".newt-code ::slotted(.tok-key)"],
  [".newt-code .tok-str", ".newt-code ::slotted(.tok-str)"],
  [".newt-code .tok-com", ".newt-code ::slotted(.tok-com)"],
  [".newt-code .tok-fn", ".newt-code ::slotted(.tok-fn)"],
])

/** `<newt-code-block>const a = 1</newt-code-block>`; whitespace is kept. */
export const NewtCodeBlock = defineStatic({
  tag: "newt-code-block",
  css: [slotted],
  display: "block",
  render: () => html`<pre part="pre" class="newt-code"><slot></slot></pre>`,
})
