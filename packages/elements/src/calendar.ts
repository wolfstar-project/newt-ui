import { html } from "lit"

import { define, sheet } from "./base"
import { NewtFormElement, missing } from "./form"
import { fire, hostCss } from "./static"

import css from "../../cli/registry/html/components/calendar.css?raw"

const DAY = 86_400_000
const pad = (value: number) => String(value).padStart(2, "0")
const toIso = (date: Date) =>
  `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`
const fromIso = (iso: string) => new Date(`${iso}T00:00:00Z`)

function todayIso() {
  const now = new Date()
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

/** The same day `amount` months away, or that month's last day. */
function shiftMonth(iso: string, amount: number) {
  const from = fromIso(iso)
  const target = new Date(
    Date.UTC(from.getUTCFullYear(), from.getUTCMonth() + amount, 1)
  )
  const last = new Date(
    Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)
  ).getUTCDate()
  target.setUTCDate(Math.min(from.getUTCDate(), last))
  return toIso(target)
}

/**
 * `<newt-calendar value="2026-11-14" min max locale week-start="1">`. Dates
 * are `YYYY-MM-DD` and the arithmetic is in UTC. Arrows, Home, End, Page Up
 * and Page Down move the focus. Fires `change`.
 */
export class NewtCalendar extends NewtFormElement {
  static override shadowRootOptions = {
    ...NewtFormElement.shadowRootOptions,
    delegatesFocus: true,
  }
  static override styles = [hostCss("inline-block"), sheet(css)]
  static override properties = {
    ...NewtFormElement.properties,
    value: { type: String },
    min: { type: String },
    max: { type: String },
    locale: { type: String },
    weekStart: { type: Number, attribute: "week-start" },
    focused: { state: true },
  }
  static events = ["change"]

  declare value: string
  declare min: string
  declare max: string
  declare locale: string
  declare weekStart: number
  declare focused: string

  constructor() {
    super()
    this.value = ""
    this.min = ""
    this.max = ""
    this.locale = "en-US"
    this.weekStart = 0
    this.focused = ""
  }

  protected override formValue() {
    return this.value || null
  }

  protected override validate() {
    return this.required && !this.value ? missing("Pick a day.") : undefined
  }

  override formResetCallback() {
    this.value = this.getAttribute("value") ?? ""
    this.focused = ""
  }

  #clamp(iso: string) {
    if (this.min && iso < this.min) return this.min
    return this.max && iso > this.max ? this.max : iso
  }

  #allowed(iso: string) {
    return (!this.min || iso >= this.min) && (!this.max || iso <= this.max)
  }

  async #move(iso: string, focus: boolean) {
    this.focused = iso
    if (!focus) return
    await this.updateComplete
    this.shadowRoot!.querySelector<HTMLElement>(`[data-date="${iso}"]`)?.focus()
  }

  #pick(iso: string) {
    this.value = iso
    void this.#move(iso, true)
    fire(this, "change", { value: iso })
  }

  #onKeyDown(event: KeyboardEvent, iso: string) {
    const forward = getComputedStyle(this).direction === "rtl" ? -1 : 1
    const at = fromIso(iso)
    const column = (at.getUTCDay() - this.weekStart + 7) % 7
    const days = new Map([
      ["ArrowLeft", -forward],
      ["ArrowRight", forward],
      ["ArrowUp", -7],
      ["ArrowDown", 7],
      ["Home", -column],
      ["End", 6 - column],
    ])
    const step = days.get(event.key)
    let next: string
    if (step !== undefined) next = toIso(new Date(at.getTime() + step * DAY))
    else if (event.key === "PageUp") next = this.#clamp(shiftMonth(iso, -1))
    else if (event.key === "PageDown") next = this.#clamp(shiftMonth(iso, 1))
    else return
    event.preventDefault()
    if (this.#allowed(next)) void this.#move(next, true)
  }

  #format(date: Date, options: Intl.DateTimeFormatOptions) {
    return new Intl.DateTimeFormat(this.locale || undefined, {
      ...options,
      timeZone: "UTC",
    }).format(date)
  }

  override render() {
    const today = todayIso()
    // The one tab stop is clamped: a disabled day cannot take focus.
    const current = this.focused || this.#clamp(this.value || today)
    const anchor = fromIso(current)
    const year = anchor.getUTCFullYear()
    const month = anchor.getUTCMonth()
    const title = this.#format(anchor, { month: "long", year: "numeric" })
    const lead =
      (new Date(Date.UTC(year, month, 1)).getUTCDay() - this.weekStart + 7) % 7
    const count = new Date(Date.UTC(year, month + 1, 0)).getUTCDate()
    const slots = Array.from({ length: lead + count }, (_, slot) =>
      slot < lead ? "" : toIso(new Date(Date.UTC(year, month, slot - lead + 1)))
    )
    const weeks = Array.from(
      { length: Math.ceil(slots.length / 7) },
      (_, week) => slots.slice(week * 7, week * 7 + 7)
    )
    // 2026-01-04 is a Sunday.
    const weekdays = Array.from(
      { length: 7 },
      (_, day) => new Date(Date.UTC(2026, 0, 4 + this.weekStart + day))
    )
    const nav = (amount: number, label: string, glyph: string) =>
      html`<button
        class="newt-calendar__nav"
        type="button"
        aria-label=${label}
        @click=${() => void this.#move(shiftMonth(current, amount), false)}
      >
        <span aria-hidden="true">${glyph}</span>
      </button>`
    return html`<div part="calendar" class="newt-calendar">
      <div class="newt-calendar__header">
        ${nav(-1, "Previous month", "‹")}
        <div class="newt-calendar__title" aria-live="polite">${title}</div>
        ${nav(1, "Next month", "›")}
      </div>
      <table class="newt-calendar__grid" role="grid" aria-label=${title}>
        <thead>
          <tr>
            ${weekdays.map(
              (date) =>
                html`<th
                  scope="col"
                  abbr=${this.#format(date, { weekday: "long" })}
                >
                  ${this.#format(date, { weekday: "short" }).slice(0, 2)}
                </th>`
            )}
          </tr>
        </thead>
        <tbody>
          ${weeks.map(
            (week) =>
              html`<tr>
                ${week.map((iso) =>
                  iso
                    ? html`<td
                        class="newt-calendar__cell"
                        role="gridcell"
                        aria-selected=${String(iso === this.value)}
                      >
                        <button
                          class="newt-calendar__day"
                          type="button"
                          data-date=${iso}
                          tabindex=${iso === current ? "0" : "-1"}
                          aria-current=${iso === today ? "date" : "false"}
                          ?disabled=${this.isDisabled || !this.#allowed(iso)}
                          @click=${() => this.#pick(iso)}
                          @keydown=${(event: KeyboardEvent) => this.#onKeyDown(event, iso)}
                        >
                          ${fromIso(iso).getUTCDate()}
                        </button>
                      </td>`
                    : html`<td class="newt-calendar__cell"></td>`
                )}
              </tr>`
          )}
        </tbody>
      </table>
    </div>`
  }
}

define("newt-calendar", NewtCalendar)

declare global {
  interface HTMLElementTagNameMap {
    "newt-calendar": NewtCalendar
  }
}
