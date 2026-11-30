/*
 * WCAG 2.1 contrast between two opaque colours. The token contract test uses
 * it to keep every text token readable on every surface, in both themes.
 */

const SHORT_HEX = /^#([\da-f])([\da-f])([\da-f])$/i
const LONG_HEX = /^#([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i

/** One sRGB channel, from its hex digits to linear light. */
function linear(hex: string): number {
  const value = Number.parseInt(hex, 16) / 255
  return value <= 0.040_45 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
}

/** WCAG 2.1 relative luminance of `#rgb` or `#rrggbb`. */
function luminance(colour: string): number {
  const short = SHORT_HEX.exec(colour)
  const match =
    short === null
      ? LONG_HEX.exec(colour)
      : short.map((digit) => digit.repeat(2))
  const [, red, green, blue] = match ?? []
  if (red === undefined || green === undefined || blue === undefined) {
    throw new Error(
      `Expected an opaque hex colour (#rgb or #rrggbb), got "${colour}".`
    )
  }
  return 0.2126 * linear(red) + 0.7152 * linear(green) + 0.0722 * linear(blue)
}

/** The contrast ratio between two opaque hex colours, from 1 to 21. */
export function contrastRatio(foreground: string, background: string): number {
  const first = luminance(foreground)
  const second = luminance(background)
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05)
}

const RGBA =
  /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?\)$/i

type Rgba = { red: number; green: number; blue: number; alpha: number }

/** `#rgb`, `#rrggbb` or `rgb[a](r, g, b[, a])` as channels from 0 to 255. */
function parseColour(colour: string): Rgba {
  const rgba = RGBA.exec(colour.trim())
  if (rgba !== null) {
    const [, red, green, blue, alpha] = rgba
    return {
      red: Number(red),
      green: Number(green),
      blue: Number(blue),
      alpha: alpha === undefined ? 1 : Number(alpha),
    }
  }
  const short = SHORT_HEX.exec(colour)
  const match =
    short === null
      ? LONG_HEX.exec(colour)
      : short.map((digit) => digit.repeat(2))
  const [, red, green, blue] = match ?? []
  if (red === undefined || green === undefined || blue === undefined) {
    throw new Error(`Expected a hex or rgb[a]() colour, got "${colour}".`)
  }
  return {
    red: Number.parseInt(red, 16),
    green: Number.parseInt(green, 16),
    blue: Number.parseInt(blue, 16),
    alpha: 1,
  }
}

const hexChannel = (value: number) =>
  Math.round(value).toString(16).padStart(2, "0")

/**
 * The opaque colour a viewer sees when `top`, which may be translucent, is
 * painted over the opaque `bottom`. Returned as `#rrggbb`.
 */
export function composite(top: string, bottom: string): string {
  const over = parseColour(top)
  const under = parseColour(bottom)
  if (under.alpha !== 1) {
    throw new Error(`Expected an opaque background colour, got "${bottom}".`)
  }
  const mix = (front: number, back: number) =>
    front * over.alpha + back * (1 - over.alpha)
  return `#${hexChannel(mix(over.red, under.red))}${hexChannel(mix(over.green, under.green))}${hexChannel(mix(over.blue, under.blue))}`
}
