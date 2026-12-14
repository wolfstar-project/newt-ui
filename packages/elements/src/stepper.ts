import { html, nothing } from "lit"

import { oneOf } from "./base"
import { defineStatic, rewrite } from "./static"

import css from "../../cli/registry/html/components/stepper.css?raw"

const STATES = ["upcoming", "current", "complete"] as const

// The orientation is the list's, and each step restates it for itself.
const step = rewrite(css, [
  [
    ".newt-stepper--vertical .newt-stepper__step:not(:last-child)",
    ":host([vertical]:not(:last-of-type)) .newt-stepper__step",
  ],
  [
    ".newt-stepper--vertical .newt-stepper__step:last-child",
    ":host([vertical]:last-of-type) .newt-stepper__step",
  ],
  [
    ".newt-stepper--vertical .newt-stepper__",
    ":host([vertical]) .newt-stepper__",
  ],
  [
    ".newt-stepper__step--complete:not(:last-child)",
    ":host(:not(:last-of-type)) .newt-stepper__step--complete",
  ],
  [
    ".newt-stepper__step:not(:last-child)",
    ":host(:not(:last-of-type)) .newt-stepper__step",
  ],
])

export const NewtStepper = defineStatic({
  tag: "newt-stepper",
  css: [css],
  display: "block",
  properties: { vertical: { type: Boolean } },
  render: (el) => {
    const sync = () => {
      const steps = el.querySelectorAll(":scope > newt-step")
      steps.forEach((child, index) => {
        child.toggleAttribute("vertical", el.vertical)
        child.setAttribute("data-index", String(index + 1))
      })
    }
    sync()
    return html`<div
      part="stepper"
      class="newt-stepper${el.vertical ? " newt-stepper--vertical" : ""}"
      role="list"
    >
      <slot @slotchange=${sync}></slot>
    </div>`
  },
})

/** `<newt-step heading="Add a bot" state="current">Token and intents</newt-step>` */
export const NewtStep = defineStatic({
  tag: "newt-step",
  css: [step, ":host(:not([vertical])){flex:1}"],
  display: "flex",
  role: "listitem",
  properties: {
    heading: {},
    state: { values: STATES },
    vertical: { type: Boolean },
    index: { type: Number, attribute: "data-index" },
  },
  render: (el) => {
    const state = oneOf(STATES, el.state) ?? "upcoming"
    return html`<div
      part="step"
      class="newt-stepper__step newt-stepper__step--${state}"
      style="flex: 1"
      aria-current=${state === "current" ? "step" : nothing}
    >
      <span part="marker" class="newt-stepper__marker" aria-hidden="true"
        >${state === "complete" ? "✓" : el.index}</span
      >
      <span class="newt-stepper__text">
        <span part="title" class="newt-stepper__title"
          >${el.heading}${
            state === "complete"
              ? html`<span class="newt-stepper__status">, completed</span>`
              : nothing
          }</span
        >
        <span part="description" class="newt-stepper__description"
          ><slot></slot
        ></span>
      </span>
    </div>`
  },
})
