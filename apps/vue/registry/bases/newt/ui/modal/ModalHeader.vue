<script setup lang="ts">
import type { HTMLAttributes } from "vue"

import { cn } from "@/lib/utils"

const props = defineProps<{
  class?: HTMLAttributes["class"]
}>()
</script>

<template>
  <div
    :class="
      cn(
        'flex shrink-0 flex-col gap-[var(--newt-space-2)] break-words px-[var(--newt-space-6)] pb-[var(--newt-space-2)] pt-[var(--newt-space-6)]',
        props.class
      )
    "
  >
    <slot />
  </div>
</template>
