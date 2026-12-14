import { css as litCss, html, nothing } from "lit"

import { NewtElement, define, sheet } from "./base"
import { hostCss, rewrite } from "./static"

import css from "../../cli/registry/html/components/scrollbar.css?raw"

/* How long an auto-hiding thumb stays after the last scroll, in ms. */
const HIDE_DELAY = 800

const styles = rewrite(css, [
  [
    ".newt-scrollbar--auto-hide:not(:hover)",
    ":host(:not(:hover)) .newt-scrollbar--auto-hide",
  ],
])

/**
 * `<newt-scroll-area overlay auto-hide style="max-height: 240px">`. The native
 * scrollbar, or with `overlay` a drawn thumb that takes no width. With
 * `focusable` the region is in the tab order.
 */
export class NewtScrollArea extends NewtElement {
  static override styles = [
    hostCss("flex"),
    sheet(styles),
    litCss`
      :host { flex-direction: column; min-height: 0; }
      .newt-scrollbar { flex: 1; min-height: 0; overflow-y: auto; }
      .newt-scrollbar--overlay {
        display: flex;
        flex-direction: column;
        overflow: hidden;
      }
      .newt-scrollbar__track[hidden] { display: none; }
    `,
  ]
  static override properties = {
    overlay: { type: Boolean },
    autoHide: { type: Boolean, attribute: "auto-hide" },
    focusable: { type: Boolean },
    label: { type: String },
  }

  declare overlay: boolean
  declare autoHide: boolean
  declare focusable: boolean
  declare label: string

  #timer: number | undefined
  #drag: { y: number; top: number; ratio: number } | undefined
  // Made on first use: only the overlay variant measures.
  #resize: ResizeObserver | undefined

  constructor() {
    super()
    this.overlay = false
    this.autoHide = false
    this.focusable = false
    this.label = "Scrollable region"
  }

  override disconnectedCallback() {
    super.disconnectedCallback()
    this.#resize?.disconnect()
    clearTimeout(this.#timer)
  }

  /** The element that scrolls. */
  get viewport() {
    const selector = this.overlay
      ? ".newt-scrollbar__viewport"
      : ".newt-scrollbar"
    return this.shadowRoot?.querySelector<HTMLElement>(selector) ?? undefined
  }

  #watch = () => {
    this.#resize?.disconnect()
    const viewport = this.viewport
    if (!viewport || !this.overlay) return
    this.#resize ??= new ResizeObserver(() => this.#draw())
    for (const element of [viewport, ...this.children])
      this.#resize.observe(element)
  }

  #draw() {
    const viewport = this.viewport
    const track = this.shadowRoot?.querySelector<HTMLElement>(
      ".newt-scrollbar__track"
    )
    const thumb = track?.firstElementChild
    if (!viewport || !track || !(thumb instanceof HTMLElement)) return
    const overflow = viewport.scrollHeight - viewport.clientHeight
    track.hidden = overflow < 1
    if (track.hidden) return
    const length = track.clientHeight
    thumb.style.height = `${(viewport.clientHeight / viewport.scrollHeight) * length}px`
    // The stylesheet caps the height, so the travel is read back from the box.
    const travel = Math.max(0, length - thumb.offsetHeight)
    thumb.style.transform = `translateY(${(viewport.scrollTop / overflow) * travel}px)`
  }

  #onScroll = () => {
    this.#draw()
    if (!this.autoHide) return
    const root = this.shadowRoot!.querySelector(".newt-scrollbar")!
    root.setAttribute("data-scrolling", "")
    clearTimeout(this.#timer)
    this.#timer = window.setTimeout(
      () => root.removeAttribute("data-scrolling"),
      HIDE_DELAY
    )
  }

  #onPointerDown = (event: PointerEvent) => {
    const viewport = this.viewport
    const thumb = event.currentTarget
    if (event.button !== 0 || !viewport || !(thumb instanceof HTMLElement))
      return
    event.preventDefault()
    const track = thumb.parentElement!
    const travel = track.clientHeight - thumb.offsetHeight
    if (travel <= 0) return
    thumb.setPointerCapture(event.pointerId)
    this.#drag = {
      y: event.clientY,
      top: viewport.scrollTop,
      ratio: (viewport.scrollHeight - viewport.clientHeight) / travel,
    }
  }

  #onPointerMove = (event: PointerEvent) => {
    const viewport = this.viewport
    if (!this.#drag || !viewport) return
    viewport.scrollTop =
      this.#drag.top + (event.clientY - this.#drag.y) * this.#drag.ratio
  }

  protected override updated() {
    this.#watch()
  }

  override render() {
    const tab = this.focusable ? "0" : nothing
    const role = this.focusable ? "group" : nothing
    const label = this.focusable ? this.label : nothing
    const hide = this.autoHide ? " newt-scrollbar--auto-hide" : ""
    if (!this.overlay)
      return html`<div
        part="viewport"
        class="newt-scrollbar${hide}"
        tabindex=${tab}
        role=${role}
        aria-label=${label}
        @scroll=${this.#onScroll}
      >
        <slot></slot>
      </div>`
    return html`<div
      part="root"
      class="newt-scrollbar newt-scrollbar--overlay${hide}"
    >
      <div
        part="viewport"
        class="newt-scrollbar__viewport"
        tabindex=${tab}
        role=${role}
        aria-label=${label}
        @scroll=${this.#onScroll}
      >
        <slot @slotchange=${this.#watch}></slot>
      </div>
      <div class="newt-scrollbar__track" aria-hidden="true" hidden>
        <div
          part="thumb"
          class="newt-scrollbar__thumb"
          @pointerdown=${this.#onPointerDown}
          @pointermove=${this.#onPointerMove}
          @lostpointercapture=${() => (this.#drag = undefined)}
        ></div>
      </div>
    </div>`
  }
}

define("newt-scroll-area", NewtScrollArea)

declare global {
  interface HTMLElementTagNameMap {
    "newt-scroll-area": NewtScrollArea
  }
}
