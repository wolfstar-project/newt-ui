import type { GlobalComponents } from "vue"

import "./index"

// The generated augmentation is only worth publishing if a tag type-checks
// and a wrong value does not. `tsc --noEmit` runs this file.

type Props<Name extends keyof GlobalComponents> = InstanceType<
  GlobalComponents[Name]
>["$props"]

export const ok: Props<"NewtButton"> = {
  variant: "danger",
  size: "sm",
  loading: true,
  class: "cta",
}

export const modal: Props<"NewtModal"> = {
  open: true,
  onClose: (event: Event) => event.type,
}

// @ts-expect-error `variant` is one of a fixed list
export const wrongVariant: Props<"NewtButton"> = { variant: "nope" }

// @ts-expect-error `loading` is a boolean
export const wrongFlag: Props<"NewtButton"> = { loading: "yes" }
