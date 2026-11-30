<script setup lang="ts">
import { DialogDescription, type DialogDescriptionProps } from "reka-ui"
import { computed, type HTMLAttributes } from "vue"

import { cn } from "@/lib/utils"

/*
 * Reka links it to the dialog with `aria-describedby`. A modal without one
 * passes `:aria-describedby="undefined"` to `ModalContent` to say so.
 */
const props = defineProps<
  DialogDescriptionProps & { class?: HTMLAttributes["class"] }
>()

const delegated = computed(() => {
  const { class: _class, ...rest } = props
  return rest
})
</script>

<template>
  <DialogDescription
    v-bind="delegated"
    :class="
      cn(
        'm-0 text-[length:var(--newt-font-size-md)] font-[number:var(--newt-font-weight-normal)] leading-[var(--newt-line-height-tight)] text-newt-text-secondary',
        props.class
      )
    "
  >
    <slot />
  </DialogDescription>
</template>
