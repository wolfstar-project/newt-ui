<script setup lang="ts">
import { ToastClose, useForwardProps, type ToastCloseProps } from "reka-ui"
import type { HTMLAttributes } from "vue"
import { Button } from "~~/registry/bases/newt/ui/button"

import { cn } from "@/lib/utils"

import { toastCloseGlyph } from "."

/*
 * The secondary icon Button, pulled 4px into the toast's padding so a
 * one-line toast keeps its height. Its accessible name is "Dismiss". With
 * `as-child`, the close behaviour and the "Dismiss" name go on your own element
 * instead; an `aria-label` on that element or on ToastClose wins.
 */
const {
  class: className,
  asChild = false,
  ...delegated
} = defineProps<ToastCloseProps & { class?: HTMLAttributes["class"] }>()

const forwarded = useForwardProps(delegated)
</script>

<template>
  <ToastClose
    v-if="asChild"
    aria-label="Dismiss"
    v-bind="forwarded"
    as-child
    :class="className"
  >
    <slot />
  </ToastClose>
  <ToastClose v-else aria-label="Dismiss" v-bind="forwarded" as-child>
    <Button
      variant="secondary"
      size="icon"
      :class="
        cn(
          '-my-[var(--newt-space-1)] -me-[var(--newt-space-1)] shrink-0 [&_svg]:size-[var(--newt-space-4)]',
          className
        )
      "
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
          <path v-for="d in toastCloseGlyph" :key="d" :d="d" />
        </svg>
      </slot>
    </Button>
  </ToastClose>
</template>
