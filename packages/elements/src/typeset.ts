import { define, oneOf } from "./base"
import { adoptLight, NewtLightElement } from "./light"

import css from "../../cli/registry/html/components/typeset.css?raw"

const VARIANTS = ["docs", "chat", "article"] as const

/**
 * Typography for rendered Markdown or CMS content, which stays in the light
 * DOM: `<newt-typeset variant="docs" measure><article>…`.
 */
export class NewtTypeset extends NewtLightElement {
  static override properties = {
    variant: { type: String, reflect: true, values: VARIANTS },
    measure: { type: Boolean, reflect: true },
  }

  declare variant: string | undefined
  declare measure: boolean

  constructor() {
    super()
    this.measure = false
  }

  override connectedCallback() {
    super.connectedCallback()
    adoptLight(this, css)
  }

  protected override updated() {
    const variant = oneOf(VARIANTS, this.variant)
    this.classList.add("typeset")
    for (const name of VARIANTS)
      this.classList.toggle(`typeset-${name}`, name === variant)
    this.classList.toggle("typeset-measure", this.measure)
  }
}

define("newt-typeset", NewtTypeset)
