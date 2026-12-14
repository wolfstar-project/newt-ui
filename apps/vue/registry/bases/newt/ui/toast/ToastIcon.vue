<script setup lang="ts">
import { computed, inject, type HTMLAttributes } from "vue"

import { cn } from "@/lib/utils"

import { TOAST_INJECTION_KEY, toastGlyphs, toastIconVariants } from "."

/* The variant's glyph, hidden from assistive technology; the text names it. */
const { class: className } = defineProps<{ class?: HTMLAttributes["class"] }>()
const ctx = inject(TOAST_INJECTION_KEY, null)
const variant = computed(() => ctx?.variant.value ?? "success")
</script>

<template>
  <div
    aria-hidden="true"
    :class="cn(toastIconVariants({ variant }), className)"
  >
    <slot>
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        <path v-for="d in toastGlyphs[variant]" :key="d" :d="d" />
      </svg>
    </slot>
  </div>
</template>
