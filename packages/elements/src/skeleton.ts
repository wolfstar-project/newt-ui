import { defineStatic } from "./static"

import css from "../../cli/registry/html/components/skeleton.css?raw"

/** `<newt-skeleton variant="avatar" style="width: 48px"></newt-skeleton>` */
export const NewtSkeleton = defineStatic({
  tag: "newt-skeleton",
  css: [css],
  display: "block",
  rootClass: "newt-skeleton",
  template: `<div part="skeleton" class="newt-skeleton"></div>`,
  enums: { variant: ["text", "avatar", "title"] },
})
