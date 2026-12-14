<script setup lang="ts">
import {
  TooltipArrow,
  TooltipContent,
  TooltipPortal,
  useForwardPropsEmits,
  type TooltipContentEmits,
  type TooltipContentProps,
} from "reka-ui"
import { computed, type HTMLAttributes } from "vue"

import { cn } from "@/lib/utils"

defineOptions({ inheritAttrs: false })

/*
 * `sideOffset` is the gap between the trigger and the arrow tip. At 0 the
 * bubble sits 8px, the arrow's height, from the trigger.
 */
const props = withDefaults(
  /*
   * No `asChild`: the content holds the label and the arrow, and a slot
   * merges onto a single child only.
   */
  defineProps<
    Omit<TooltipContentProps, "asChild"> & {
      class?: HTMLAttributes["class"]
      /**
       * The element it is portalled into. Defaults to `body`; pass the
       * enclosing native `<dialog>` or a themed wrapper to keep it there.
       */
      container?: string | HTMLElement
    }
  >(),
  { sideOffset: 0 }
)
const emits = defineEmits<TooltipContentEmits>()

const delegated = computed(() => {
  const { class: _class, container: _container, ...rest } = props
  return rest
})
const forwarded = useForwardPropsEmits(delegated, emits)
</script>

<template>
  <TooltipPortal :to="props.container">
    <!--
      The edge is an inset shadow, not a border: a border would shift the
      arrow off the trigger's centre, because Reka places it inside the
      border. Reka keeps the bubble mounted until its close animation ends. It grows
      out of the side that faces the trigger; `scale` leaves `transform` to
      the positioning wrapper. Reduced motion turns both animations off.
    -->
    <TooltipContent
      v-bind="{ ...forwarded, ...$attrs }"
      :class="
        cn(
          'z-[120] box-border w-max max-w-[200px] break-words rounded-[var(--newt-radius-md)] bg-newt-bg-floating px-[var(--newt-space-3)] py-[var(--newt-space-2)] text-center text-[length:var(--newt-font-size-xs)] font-[number:var(--newt-font-weight-medium)] leading-[16px] text-newt-text-primary shadow-[inset_0_0_0_1px_var(--newt-border-subtle),var(--newt-shadow-elevation-high)] origin-[var(--reka-tooltip-content-transform-origin)] data-[state=delayed-open]:animate-[newt-tooltip-in_var(--newt-duration-fast)_var(--newt-ease-out)] data-[state=instant-open]:animate-[newt-tooltip-in_var(--newt-duration-fast)_var(--newt-ease-out)] data-[state=closed]:animate-[newt-tooltip-out_var(--newt-duration-fast)_var(--newt-ease-out)] motion-reduce:data-[state=delayed-open]:animate-none motion-reduce:data-[state=instant-open]:animate-none motion-reduce:data-[state=closed]:animate-none',
          props.class
        )
      "
    >
      <slot />
      <!--
        The arrow points down; Reka turns it to face the trigger on whichever
        side the bubble ends up. It is the edge colour over the surface, then
        the surface 1px further in. Moved 1px into the bubble, it covers the
        bubble's edge where they meet, so the two read as one shape.
      -->
      <TooltipArrow as-child :width="16" :height="8">
        <svg
          viewBox="0 0 16 8"
          aria-hidden="true"
          class="block -translate-y-px overflow-visible"
        >
          <path
            class="fill-newt-bg-floating"
            d="M0 1H16L9.4 7.6Q8 9 6.6 7.6Z"
          />
          <path
            class="fill-newt-border-subtle"
            d="M0 1H16L9.4 7.6Q8 9 6.6 7.6Z"
          />
          <path
            class="fill-newt-bg-floating"
            d="M0 0H16L9.4 6.6Q8 8 6.6 6.6Z"
          />
        </svg>
      </TooltipArrow>
    </TooltipContent>
  </TooltipPortal>
</template>

<style>
@keyframes newt-tooltip-in {
  from {
    opacity: 0;
    scale: 0.95;
  }
}
@keyframes newt-tooltip-out {
  to {
    opacity: 0;
    scale: 0.95;
  }
}
</style>
