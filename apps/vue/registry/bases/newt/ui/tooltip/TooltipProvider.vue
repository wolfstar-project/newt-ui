<script setup lang="ts">
import { TooltipProvider, type TooltipProviderProps } from "reka-ui"

/*
 * Optional. Wrap a group of tooltips in one provider and they share its
 * delays: after one closes, its neighbour opens with no wait. The provider
 * holds the one default for `delay`; a lone `Tooltip` brings its own.
 */
const { delay = 0, ...rest } = defineProps<
  Omit<TooltipProviderProps, "delayDuration"> & {
    /**
     * Milliseconds the pointer rests on a trigger before its tooltip opens.
     * Keyboard focus opens it at once.
     */
    delay?: number
  }
>()
</script>

<template>
  <TooltipProvider v-bind="rest" :delay-duration="delay">
    <slot />
  </TooltipProvider>
</template>
