<script setup lang="ts">
import { TabsList, useForwardProps, type TabsListProps } from "reka-ui"
import { provide, toRef, type HTMLAttributes } from "vue"

import { cn } from "@/lib/utils"

import { type TabsVariant, tabsListVariants, tabsVariantKey } from "."

const {
  class: className,
  variant = "line",
  ...delegated
} = defineProps<
  TabsListProps & {
    class?: HTMLAttributes["class"]
    /** `line` draws a bar under the active tab; `pill` fills it. */
    variant?: TabsVariant
  }
>()

/*
 * Forward only the props the caller set: Vue turns an absent boolean prop
 * into `false`, which would switch off Reka's `loop` default.
 */
const forwarded = useForwardProps(delegated)

provide(
  tabsVariantKey,
  toRef(() => variant)
)
</script>

<template>
  <TabsList
    v-bind="forwarded"
    :data-variant="variant"
    :class="cn(tabsListVariants({ variant }), className)"
  >
    <slot />
  </TabsList>
</template>
