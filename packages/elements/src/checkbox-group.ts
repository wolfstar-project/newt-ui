import { html, nothing } from "lit"

import "./checkbox"
import { defineStatic, fire } from "./static"

import css from "../../cli/registry/html/components/checkbox-group.css?raw"

/**
 * Groups `<newt-checkbox>`es. A child with the `all` attribute checks or
 * unchecks the rest and shows the mixed state. Fires `values` with the list.
 */
export const NewtCheckboxGroup = defineStatic({
  tag: "newt-checkbox-group",
  css: [css],
  display: "block",
  properties: { label: {} },
  events: ["values"],
  render: (el) => {
    const boxes = () => [...el.querySelectorAll("newt-checkbox")]
    const items = () => boxes().filter((box) => !box.hasAttribute("all"))
    const syncAll = () => {
      const enabled = items().filter((box) => !box.hasAttribute("disabled"))
      const on = enabled.filter((box) => box.hasAttribute("checked")).length
      for (const all of boxes().filter((box) => box.hasAttribute("all"))) {
        all.toggleAttribute("checked", on > 0 && on === enabled.length)
        all.toggleAttribute("indeterminate", on > 0 && on < enabled.length)
      }
    }
    const onChange = (event: Event) => {
      const box = event.target
      if (!(box instanceof Element) || box.localName !== "newt-checkbox") return
      if (box.hasAttribute("all")) {
        const on = box.hasAttribute("checked")
        for (const item of items())
          if (!item.hasAttribute("disabled"))
            item.toggleAttribute("checked", on)
      }
      // The children reflect `checked` on their next render.
      queueMicrotask(() => {
        syncAll()
        fire(el, "values", {
          values: items()
            .filter((item) => item.hasAttribute("checked"))
            .map((item) => item.getAttribute("value") ?? "on"),
        })
      })
    }
    return html`<div
      part="group"
      class="newt-checkgroup"
      role="group"
      aria-label=${el.label ?? nothing}
    >
      <slot @slotchange=${syncAll} @change=${onChange}></slot>
    </div>`
  },
})
