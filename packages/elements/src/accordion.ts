import { html } from "lit"

import { defineStatic, fire, rewrite } from "./static"

import css from "../../cli/registry/html/components/accordion.css?raw"

const item = rewrite(css, [
  [
    ".newt-accordion__item + .newt-accordion__item",
    ":host(:not(:first-of-type)) .newt-accordion__item",
  ],
])

const chevron = html`<svg
  class="newt-accordion__chevron"
  viewBox="0 0 24 24"
  aria-hidden="true"
>
  <path fill="none" stroke="currentColor" stroke-width="2" d="m9 6 6 6-6 6" />
</svg>`

/**
 * With `exclusive`, opening one item closes the others: `<details name>` only
 * groups within one tree, and each item has its own shadow root.
 */
export const NewtAccordion = defineStatic({
  tag: "newt-accordion",
  css: [css],
  display: "block",
  properties: { exclusive: { type: Boolean } },
  render: (el) => {
    const onToggle = (event: Event) => {
      const opened = event.target
      if (!el.exclusive || !(opened instanceof Element)) return
      if (!opened.hasAttribute("open")) return
      for (const other of el.querySelectorAll(":scope > newt-accordion-item"))
        if (other !== opened) other.removeAttribute("open")
    }
    return html`<div part="accordion" class="newt-accordion">
      <slot @toggle=${onToggle}></slot>
    </div>`
  },
})

/** `<newt-accordion-item heading="Can I undo a ban?">Yes.</newt-accordion-item>` */
export const NewtAccordionItem = defineStatic({
  tag: "newt-accordion-item",
  css: [item],
  display: "block",
  properties: { heading: {}, open: { type: Boolean } },
  events: ["toggle"],
  render: (el) => {
    const onToggle = (event: Event) => {
      const details = event.target
      if (!(details instanceof HTMLDetailsElement)) return
      if (details.open === el.open) return
      el.open = details.open
      el.toggleAttribute("open", details.open)
      fire(el, "toggle", { open: details.open })
    }
    return html`<details
      part="item"
      class="newt-accordion__item"
      ?open=${el.open}
      @toggle=${onToggle}
    >
      <summary part="trigger" class="newt-accordion__trigger">
        <slot name="heading">${el.heading}</slot>${chevron}
      </summary>
      <div part="content" class="newt-accordion__content"><slot></slot></div>
    </details>`
  },
})
