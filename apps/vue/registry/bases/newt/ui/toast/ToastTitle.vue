<script setup lang="ts">
import { ToastTitle, useForwardProps, type ToastTitleProps } from "reka-ui"
import { computed, type HTMLAttributes } from "vue"

import { cn } from "@/lib/utils"

const props = defineProps<
  ToastTitleProps & { class?: HTMLAttributes["class"] }
>()

const delegated = computed(() => {
  const { class: _class, ...rest } = props
  return rest
})
const forwarded = useForwardProps(delegated)
</script>

<template>
  <ToastTitle
    v-bind="forwarded"
    :class="cn('font-[number:var(--newt-font-weight-medium)]', props.class)"
  >
    <slot />
  </ToastTitle>
</template>
