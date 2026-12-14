import { html } from "lit"

import { oneOf } from "./base"
import { bem, defineStatic } from "./static"

import css from "../../cli/registry/html/components/skeleton.css?raw"

const VARIANTS = ["text", "avatar", "title"] as const

/** `<newt-skeleton variant="avatar" style="width: 48px"></newt-skeleton>` */
export const NewtSkeleton = defineStatic({
  tag: "newt-skeleton",
  css: [css],
  display: "block",
  properties: { variant: { values: VARIANTS } },
  render: (el) =>
    html`<div
      part="skeleton"
      class=${bem("newt-skeleton", oneOf(VARIANTS, el.variant))}
    ></div>`,
})
