import { html, nothing } from "lit"

import { defineStatic, fire } from "./static"

import css from "../../cli/registry/html/components/spoiler.css?raw"

/**
 * `<newt-spoiler label="Spoiler, click to reveal">hidden text</newt-spoiler>`
 *
 * Hidden, the content is `inert` and the chip is a button named by `label`.
 * A click, Enter or Space reveals it. Revealing fires `change`.
 */
export const NewtSpoiler = defineStatic({
  tag: "newt-spoiler",
  css: [css],
  display: "inline",
  properties: { revealed: { type: Boolean }, label: {} },
  events: ["change"],
  render: (el) => {
    const toggle = () => {
      el.revealed = !el.revealed
      fire(el, "change", { revealed: el.revealed })
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (el.revealed) return
      if (event.key !== "Enter" && event.key !== " ") return
      event.preventDefault()
      toggle()
    }
    return html`<span
      part="spoiler"
      class="newt-spoiler${el.revealed ? " newt-spoiler--revealed" : ""}"
      role=${el.revealed ? nothing : "button"}
      tabindex=${el.revealed ? nothing : "0"}
      aria-label=${el.revealed ? nothing : (el.label ?? "Spoiler, click to reveal")}
      aria-expanded=${el.revealed ? nothing : "false"}
      @click=${toggle}
      @keydown=${onKeyDown}
      ><span class="newt-spoiler__content" ?inert=${!el.revealed}
        ><slot></slot></span
    ></span>`
  },
})
