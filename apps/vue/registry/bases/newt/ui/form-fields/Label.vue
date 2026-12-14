<script setup lang="ts">
import { Label, type LabelProps } from "reka-ui"
import type { HTMLAttributes } from "vue"

import { cn } from "@/lib/utils"

import { useFieldContext } from "."

/*
 * Reka Label is a native `<label>` that does not select its text on a double
 * press, so a quick second press on it only reaches the control. Inside a
 * field it points at the field's control unless given `for`.
 */
const {
  class: className,
  for: htmlFor,
  ...rest
} = defineProps<LabelProps & { class?: HTMLAttributes["class"] }>()

const field = useFieldContext()
</script>

<template>
  <Label
    v-bind="rest"
    :for="htmlFor ?? field?.controlId"
    :class="
      cn(
        'font-[family-name:var(--newt-font-sans)] text-[length:var(--newt-font-size-md)] font-[number:var(--newt-font-weight-medium)] leading-[var(--newt-line-height-tight)] text-newt-text-primary',
        className
      )
    "
  >
    <slot />
  </Label>
</template>
