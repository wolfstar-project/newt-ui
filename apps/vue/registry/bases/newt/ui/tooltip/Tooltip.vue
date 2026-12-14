<script setup lang="ts">
import {
  injectTooltipProviderContext,
  TooltipRoot,
  useForwardPropsEmits,
  type TooltipRootEmits,
  type TooltipRootProps,
} from "reka-ui"
import { computed } from "vue"

import TooltipProvider from "./TooltipProvider.vue"

const props = defineProps<
  Omit<TooltipRootProps, "delayDuration"> & {
    /**
     * Milliseconds the pointer rests on the trigger before it opens.
     * Overrides the provider's `delay` for this tooltip.
     */
    delay?: number
  }
>()
const emits = defineEmits<TooltipRootEmits>()

/* Only the props the caller set reach Reka, so its own defaults still apply. */
const delegated = computed(() => {
  const { delay: _delay, ...rest } = props
  return rest
})
const forwarded = useForwardPropsEmits(delegated, emits)

/* A tooltip with no `TooltipProvider` above it brings its own. */
const shared = injectTooltipProviderContext(null)
</script>

<template>
  <TooltipRoot v-if="shared" v-bind="forwarded" :delay-duration="props.delay">
    <slot />
  </TooltipRoot>
  <TooltipProvider v-else :delay="props.delay">
    <TooltipRoot v-bind="forwarded">
      <slot />
    </TooltipRoot>
  </TooltipProvider>
</template>
