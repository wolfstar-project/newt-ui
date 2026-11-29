<script setup lang="ts">
import type { HTMLAttributes } from "vue"

import { cn } from "@/lib/utils"

/*
 * The part that scrolls when the panel reaches the viewport height. The header
 * and the footer keep their size. A form that wraps the body and the footer
 * needs nothing: a form child of the panel is `display: contents`.
 */

const props = defineProps<{
  class?: HTMLAttributes["class"]
}>()
</script>

<template>
  <div
    :class="
      cn(
        'min-h-0 flex-[0_1_auto] overflow-y-auto overscroll-contain break-words px-[var(--newt-space-6)] pb-[var(--newt-space-2)] pt-[var(--newt-space-4)] text-[length:var(--newt-font-size-md)] leading-[var(--newt-line-height-tight)] text-newt-text-secondary',
        props.class
      )
    "
  >
    <slot />
  </div>
</template>
