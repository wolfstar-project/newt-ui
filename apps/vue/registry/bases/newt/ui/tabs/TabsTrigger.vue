<script setup lang="ts">
import { TabsTrigger, useForwardProps, type TabsTriggerProps } from "reka-ui"
import { inject, ref, type HTMLAttributes } from "vue"

import { cn } from "@/lib/utils"

import { tabsTriggerVariants, tabsVariantKey } from "."

const { class: className, ...delegated } = defineProps<
  TabsTriggerProps & { class?: HTMLAttributes["class"] }
>()

const emit = defineEmits<{ focus: [event: FocusEvent] }>()

const forwarded = useForwardProps(delegated)
const variant = inject(tabsVariantKey, ref("line"))

/*
 * The browser leaves a half-hidden trigger where it is when it takes focus;
 * scroll the list just far enough to show all of it. Only for keyboard
 * focus, so a press with the mouse does not move the page, and not when your
 * own `@focus` handler, which runs first, prevented the default.
 */
const reveal = (event: FocusEvent) => {
  /*
   * A focus event is not cancelable, so `preventDefault()` leaves
   * `defaultPrevented` false. The call is recorded here instead, as React's
   * synthetic event does.
   */
  let prevented = false
  const preventDefault = event.preventDefault.bind(event)
  Object.defineProperty(event, "preventDefault", {
    configurable: true,
    value: () => {
      prevented = true
      preventDefault()
    },
  })
  emit("focus", event)
  const trigger = event.currentTarget
  if (
    !prevented &&
    trigger instanceof HTMLElement &&
    trigger.matches(":focus-visible")
  )
    trigger.scrollIntoView({ block: "nearest", inline: "nearest" })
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
