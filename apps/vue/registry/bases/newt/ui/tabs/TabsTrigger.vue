<script setup lang="ts">
import { TabsTrigger, useForwardProps, type TabsTriggerProps } from "reka-ui"
import { inject, ref, type HTMLAttributes } from "vue"

import { cn } from "@/lib/utils"

import { tabsTriggerVariants, tabsVariantKey } from "."

const { class: className, ...delegated } = defineProps<
  TabsTriggerProps & { class?: HTMLAttributes["class"] }
>()

const forwarded = useForwardProps(delegated)
const variant = inject(tabsVariantKey, ref("line"))

/*
 * The browser leaves a half-hidden trigger where it is when it takes focus;
 * scroll the list just far enough to show all of it.
 */
const reveal = (event: FocusEvent) => {
  if (event.currentTarget instanceof HTMLElement)
    event.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest" })
}
</script>

<template>
  <TabsTrigger
    v-bind="forwarded"
    :class="cn(tabsTriggerVariants({ variant }), className)"
    @focus="reveal"
  >
    <slot />
  </TabsTrigger>
</template>
