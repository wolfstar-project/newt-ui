<script setup lang="ts">
import type { HTMLAttributes } from "vue"

import { cn } from "@/lib/utils"

const { class: className } = defineProps<{ class?: HTMLAttributes["class"] }>()
</script>

<template>
  <div
    :class="
      cn(
        'flex min-w-0 flex-1 flex-col items-start gap-[var(--newt-space-1)]',
        className
      )
    "
  >
    <slot />
  </div>
</template>
