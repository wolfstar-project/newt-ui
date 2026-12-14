<script setup lang="ts">
import {
  ToastViewport,
  useForwardProps,
  type ToastViewportProps,
} from "reka-ui"
import type { HTMLAttributes } from "vue"

import { cn } from "@/lib/utils"

/*
 * The list every toast of the provider is rendered into, wherever the toast
 * itself is written. It floats at the bottom inline-end corner, so a toast
 * slides in from the inline-end edge, mirrored in a right-to-left page. Pass
 * `class="static items-start"` to lay it out in the page flow instead. A
 * viewport placed elsewhere sets `--newt-toast-slide` to the offset a toast
 * enters from, such as `[--newt-toast-slide:0_-100%]` at the top.
 */
const { class: className, ...delegated } = defineProps<
  ToastViewportProps & { class?: HTMLAttributes["class"] }
>()

const forwarded = useForwardProps(delegated)
</script>

<template>
  <ToastViewport
    v-bind="forwarded"
    :class="
      cn(
        'fixed bottom-[var(--newt-space-4)] end-[var(--newt-space-4)] z-[130] m-0 flex max-w-[calc(100vw-2*var(--newt-space-4))] list-none flex-col items-end gap-[var(--newt-space-2)] p-0 [--newt-toast-slide:calc(var(--newt-dir,1)*100%)_0] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-newt-focus-ring',
        className
      )
    "
  />
</template>

<style>
/* `translate` leaves `transform` to a swipe. */
@keyframes newt-toast-in {
  from {
    opacity: 0;
    translate: var(--newt-toast-slide);
  }
}
@keyframes newt-toast-out {
  to {
    opacity: 0;
    translate: var(--newt-toast-slide);
  }
}
</style>
