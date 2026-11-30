<script setup lang="ts">
import {
  DialogContent,
  DialogOverlay,
  DialogPortal,
  useForwardPropsEmits,
  type DialogContentEmits,
  type DialogContentProps,
} from "reka-ui"
import type { HTMLAttributes } from "vue"

import { cn } from "@/lib/utils"

import { type ModalSize, modalContentVariants } from "."

defineOptions({ inheritAttrs: false })

const {
  class: className,
  container,
  size = "md",
  ...delegated
} = defineProps<
  DialogContentProps & {
    class?: HTMLAttributes["class"]
    /**
     * The element the overlay and panel are portalled into. Defaults to
     * `body`. A modal opened below a `DirectionProvider` or a themed wrapper
     * passes that element, so it keeps the direction and the palette.
     */
    container?: string | HTMLElement
    /** The panel's maximum width: `sm` 400px, `md` 480px, `lg` 680px. */
    size?: ModalSize
  }
>()
const emits = defineEmits<DialogContentEmits>()

const forwarded = useForwardPropsEmits(delegated, emits)

const overlayClass =
  "fixed inset-0 z-[100] bg-newt-overlay data-[state=open]:animate-[newt-modal-overlay-in_var(--newt-duration-slow)_var(--newt-ease-overlay)] data-[state=closed]:animate-[newt-modal-overlay-out_var(--newt-duration-fast)_var(--newt-ease-overlay)_forwards] motion-reduce:data-[state=open]:animate-none motion-reduce:data-[state=closed]:animate-none"
</script>

<template>
  <DialogPortal :to="container">
    <DialogOverlay :class="overlayClass" />
    <DialogContent
      v-bind="{ ...forwarded, ...$attrs }"
      :data-size="size"
      :class="cn(modalContentVariants({ size }), className)"
    >
      <slot />
    </DialogContent>
  </DialogPortal>
</template>

<style>
/* `scale` leaves `transform` free for a caller that positions the panel. */
@keyframes newt-modal-in {
  from {
    opacity: 0;
    scale: 0.95;
  }
}
@keyframes newt-modal-out {
  to {
    opacity: 0;
    scale: 0.95;
  }
}
@keyframes newt-modal-overlay-in {
  from {
    opacity: 0;
  }
}
@keyframes newt-modal-overlay-out {
  to {
    opacity: 0;
  }
}
</style>
