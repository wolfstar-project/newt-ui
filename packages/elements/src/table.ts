import { define } from "./base"
import { adoptLight, NewtLightElement } from "./light"

import css from "../../cli/registry/html/components/table.css?raw"

/**
 * `<newt-table><table class="newt-table">…</table></newt-table>`. A native
 * table keeps its semantics only in one tree, and a shadow root's stylesheet
 * cannot reach cells in the light DOM: so this element has no shadow root and
 * puts `table.css` in the tree it lives in.
 */
export class NewtTable extends NewtLightElement {
  override connectedCallback() {
    super.connectedCallback()
    adoptLight(this, `newt-table{display:block}${css}`)
    this.classList.add("newt-table-wrap")
  }
}

define("newt-table", NewtTable)
