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
        'flex shrink-0 flex-wrap justify-end gap-[var(--newt-space-2)] px-[var(--newt-space-6)] py-[var(--newt-space-4)]',
        props.class
      )
    "
  >
    <slot />
  </div>
</template>
