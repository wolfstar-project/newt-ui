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
