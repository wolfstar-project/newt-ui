<script setup lang="ts">
import {
  ToastRoot,
  useForwardPropsEmits,
  type ToastRootEmits,
  type ToastRootProps,
} from "reka-ui"
import { computed, provide, type HTMLAttributes } from "vue"

import { cn } from "@/lib/utils"

import {
  TOAST_INJECTION_KEY,
  toastAnnouncement,
  toastVariants,
  type ToastVariant,
} from "."

/*
 * Use `v-model:open` to control it. `duration` is the time in ms before it
 * dismisses itself: it defaults to the provider's `duration`, which is 5000,
 * and 0 disables it. A `danger` toast is announced as `foreground`, which
 * interrupts; the others as `background`. `type` overrides that.
 */
const {
  class: className,
  variant = "success",
  type,
  ...delegated
} = defineProps<
  ToastRootProps & {
    class?: HTMLAttributes["class"]
    variant?: ToastVariant
  }
>()
const emits = defineEmits<ToastRootEmits>()

const forwarded = useForwardPropsEmits(delegated, emits)

provide(TOAST_INJECTION_KEY, {
  variant: computed(() => variant),
})
</script>

<template>
  <ToastRoot
    v-bind="forwarded"
    :type="type ?? toastAnnouncement(variant)"
    :data-variant="variant"
    :class="cn(toastVariants({ variant }), className)"
  >
    <slot />
  </ToastRoot>
</template>
