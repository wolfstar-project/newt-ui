import { html } from "lit"

import { oneOf } from "./base"
import { defineStatic } from "./static"

import css from "../../cli/registry/html/components/timestamp.css?raw"

const STYLES = {
  shortTime: { hour: "numeric", minute: "2-digit" },
  longTime: { hour: "numeric", minute: "2-digit", second: "2-digit" },
  shortDate: { day: "2-digit", month: "2-digit", year: "numeric" },
  longDate: { day: "numeric", month: "long", year: "numeric" },
  shortDateTime: {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  },
  longDateTime: {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  },
  short: { dateStyle: "short", timeStyle: "short" },
  long: { dateStyle: "full", timeStyle: "short" },
} as const

const FORMATS = [
  "relative",
  "short",
  "long",
  "shortTime",
  "longTime",
  "shortDate",
  "longDate",
  "shortDateTime",
  "longDateTime",
] as const
const UNITS = [
  ["year", 31_536_000],
  ["month", 2_592_000],
  ["day", 86_400],
  ["hour", 3600],
  ["minute", 60],
  ["second", 1],
] as const

/** `date` against `now` in words, in the largest unit that fits. */
export function relativeTime(date: Date, now: Date, locale?: string) {
  const seconds = Math.round((date.getTime() - now.getTime()) / 1000)
  const [unit, size] =
    UNITS.find(([, length]) => Math.abs(seconds) >= length) ?? UNITS[5]
  return new Intl.RelativeTimeFormat(locale, { numeric: "auto" }).format(
    Math.trunc(seconds / size),
    unit
  )
}

/**
 * `<newt-timestamp datetime="2026-09-12T20:00:00Z"></newt-timestamp>`. The
 * content replaces the formatted text; the full date is the tooltip.
 */
export const NewtTimestamp = defineStatic({
  tag: "newt-timestamp",
  css: [css],
  properties: { datetime: {}, format: { values: FORMATS }, locale: {} },
  render: (el) => {
    const date = new Date(el.datetime ?? "")
    if (Number.isNaN(date.getTime()))
      return html`<time part="time" class="newt-timestamp"><slot></slot></time>`
    const format = oneOf(FORMATS, el.format) ?? "relative"
    const locale = el.locale || undefined
    const full = date.toLocaleString(locale, {
      dateStyle: "full",
      timeStyle: "short",
    })
    const text =
      format === "relative"
        ? relativeTime(date, new Date(), locale)
        : date.toLocaleString(locale, STYLES[format])
    return html`<time
      part="time"
      class="newt-timestamp"
      datetime=${el.datetime ?? ""}
      title=${full}
      ><slot>${text}</slot></time
    >`
  },
})
