import type { SvelteHTMLElements } from "svelte/elements"

import "./index"

type Button = SvelteHTMLElements["newt-button"]

// The generated augmentation is only worth publishing if a tag type-checks
// and a wrong value does not. `tsc --noEmit` runs this file.

export const ok: Button = {
  variant: "danger",
  size: "sm",
  loading: true,
  class: "cta",
}

export const modal: SvelteHTMLElements["newt-modal"] = {
  open: true,
  onclose: (event: Event) => event.type,
}

// @ts-expect-error `variant` is one of a fixed list
export const wrongVariant: Button = { variant: "nope" }

// @ts-expect-error `loading` is a boolean
export const wrongFlag: Button = { loading: "yes" }
