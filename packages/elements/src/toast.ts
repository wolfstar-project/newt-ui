import { css as litCss, html, nothing } from "lit"

import { NewtElement, define, oneOf, sheet } from "./base"
import { fire, hostCss } from "./static"

import button from "../../cli/registry/html/components/button.css?raw"
import css from "../../cli/registry/html/components/toast.css?raw"

const VARIANTS = ["info", "success", "warning", "danger"] as const
const RING = "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18Z"
const ICONS = {
  info: `${RING}M12 11v5M12 8h.01`,
  success: `${RING}M8.5 12.5l2.5 2.5l4.5-5`,
  warning: "M12 4L21 19.5H3ZM12 10v4M12 16.8h.01",
  danger: `${RING}M9.5 9.5l5 5M14.5 9.5l-5 5`,
}
/* The longest delay `setTimeout` accepts; a longer one fires at once. */
const MAX_DELAY = 2 ** 31 - 1

const icon = (path: string) =>
  html`<svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
  >
    <path d=${path} />
  </svg>`

/**
 * `<newt-toast variant="danger" heading="Not sent" description="Offline">`.
 * Closes itself after `duration` ms (5000; 0 keeps it), pausing while hovered
 * or focused. An `action` slot holds a button. Fires `dismiss`.
 */
export class NewtToast extends NewtElement {
  static override styles = [hostCss("block"), sheet(button), sheet(css)]
  static override properties = {
    variant: { type: String, reflect: true, values: VARIANTS },
    heading: { type: String },
    description: { type: String },
    duration: { type: Number },
    closing: { state: true },
  }
  static events = ["dismiss"]

  declare variant: string | undefined
  declare heading: string
  declare description: string | undefined
  declare duration: number
  declare closing: boolean

  #timer: number | undefined
  #remaining = 0
  #startedAt = 0
  #hovered = false
  #focused = false
  #returnTo: Element | null = null

  constructor() {
    super()
    this.heading = ""
    this.duration = 5000
    this.closing = false
    this.addEventListener("pointerenter", () => {
      this.#hovered = true
      this.#pause()
    })
    this.addEventListener("pointerleave", () => {
      this.#hovered = false
      this.#start()
    })
    this.addEventListener("focusin", (event) => {
      const from = event.relatedTarget
      if (from instanceof Element && !this.contains(from)) this.#returnTo = from
      this.#focused = true
      this.#pause()
    })
    this.addEventListener("focusout", () => {
      this.#focused = false
      this.#start()
    })
    this.addEventListener("keydown", (event) => {
      if (event.key === "Escape") this.dismiss()
    })
  }

  override connectedCallback() {
    super.connectedCallback()
    this.#remaining = this.duration
    void this.updateComplete.then(() => this.#start())
  }

  override disconnectedCallback() {
    super.disconnectedCallback()
    clearTimeout(this.#timer)
    this.#timer = undefined
  }

  #start() {
    const timed = this.duration > 0 && this.duration <= MAX_DELAY
    if (this.closing || !timed || this.#hovered || this.#focused) return
    clearTimeout(this.#timer)
    this.#startedAt = Date.now()
    this.#timer = window.setTimeout(() => this.dismiss(), this.#remaining)
  }

  #pause() {
    if (this.#timer === undefined) return
    clearTimeout(this.#timer)
    this.#timer = undefined
    this.#remaining -= Date.now() - this.#startedAt
  }

  /** Before the toast goes, gives focus somewhere it can stay. */
  #releaseFocus() {
    if (!this.matches(":focus-within")) return
    const sibling = this.nextElementSibling ?? this.previousElementSibling
    const target =
      sibling instanceof NewtToast
        ? sibling.shadowRoot?.querySelector<HTMLElement>(".newt-toast__close")
        : this.#returnTo
    if (target instanceof HTMLElement) target.focus()
  }

  dismiss() {
    if (this.closing || !fire(this, "dismiss")) return
    this.#releaseFocus()
    this.closing = true
    clearTimeout(this.#timer)
    this.inert = true
    void this.updateComplete.then(() => {
      const toast = this.shadowRoot?.querySelector(".newt-toast")
      const exit = toast?.getAnimations?.() ?? []
      if (!exit.length) return this.remove()
      void Promise.allSettled(exit.map((each) => each.finished)).then(() =>
        this.remove()
      )
    })
  }

  override render() {
    const variant = oneOf(VARIANTS, this.variant) ?? "success"
    const danger = variant === "danger"
    return html`<div
      part="toast"
      class="newt-toast newt-toast--${variant}"
      data-state=${this.closing ? "closed" : "open"}
    >
      <div class="newt-toast__icon" aria-hidden="true">
        ${icon(ICONS[variant])}
      </div>
      <div
        class="newt-toast__content"
        role=${danger ? "alert" : "status"}
        aria-live=${danger ? nothing : "polite"}
      >
        <div class="newt-toast__title">${this.heading}</div>
        ${
          this.description
            ? html`<div class="newt-toast__desc">${this.description}</div>`
            : nothing
        }
        <slot></slot>
        <slot name="action"></slot>
      </div>
      <button
        class="newt-toast__close newt-btn newt-btn--secondary newt-btn--icon"
        type="button"
        aria-label="Dismiss"
        @click=${() => this.dismiss()}
      >
        ${icon("M7 7l10 10M17 7L7 17")}
      </button>
    </div>`
  }
}

/**
 * The region toasts stack in. It floats unless `inline`.
 */
export class NewtToastViewport extends NewtElement {
  static override styles = [sheet(css), litCss`:host { display: contents; }`]
  static override properties = { inline: { type: Boolean } }

  declare inline: boolean

  constructor() {
    super()
    this.inline = false
  }

  override render() {
    return html`<section
      part="viewport"
      class="newt-toast-viewport${this.inline ? " newt-toast-viewport--inline" : ""}"
      role="region"
      aria-label="Notifications"
    >
      <slot></slot>
    </section>`
  }
}

define("newt-toast", NewtToast)
define("newt-toast-viewport", NewtToastViewport)

export interface ToastOptions {
  title: string
  description?: string
  variant?: (typeof VARIANTS)[number]
  duration?: number
}

/**
 * Puts a toast in the page's floating viewport, creating it the first time,
 * and returns it.
 */
export function showToast(options: ToastOptions) {
  let viewport = document.querySelector("newt-toast-viewport:not([inline])")
  if (!viewport) {
    viewport = document.createElement("newt-toast-viewport")
    document.body.append(viewport)
  }
  const toast = document.createElement("newt-toast")
  toast.heading = options.title
  toast.description = options.description
  toast.variant = options.variant ?? "success"
  toast.duration = options.duration ?? 5000
  viewport.append(toast)
  return toast
}

declare global {
  interface HTMLElementTagNameMap {
    "newt-toast": NewtToast
    "newt-toast-viewport": NewtToastViewport
  }
}
