<script setup lang="ts">
import { computed, useAttrs, type HTMLAttributes } from "vue"

import { cn } from "@/lib/utils"

import {
  controlBoxClassName,
  controlWiring,
  useFieldContext,
  type AriaInvalid,
} from "."

defineOptions({ inheritAttrs: false })

const {
  class: className,
  /* `undefined` means "let the field decide"; see `Input`. */
  invalid = undefined,
  id,
  disabled = false,
  hidden = false,
  ariaDescribedby,
  ariaInvalid,
} = defineProps<{
  class?: HTMLAttributes["class"]
  /**
   * Marks the textarea as failing validation. Inside a `Field`, the field's
   * `invalid` applies when this is left undefined.
   */
  invalid?: boolean
  id?: string
  disabled?: boolean
  /**
   * Hides the textarea. Its `block` class would beat Tailwind v3's preflight
   * `[hidden]`, so the `hidden` class goes with it; see `Input`.
   */
  hidden?: boolean
  /** Ids to describe the control with, before the field's own. */
  ariaDescribedby?: string
  ariaInvalid?: AriaInvalid
}>()

const model = defineModel<string>()
const attrs = useAttrs()
const field = useFieldContext()

const wiring = computed(() =>
  controlWiring(field, {
    id,
    invalid,
    describedBy: ariaDescribedby,
    ariaInvalid,
  })
)
</script>

<template>
  <textarea
    v-bind="attrs"
    v-model="model"
    :id="wiring.id"
    :disabled="disabled"
    :hidden="hidden || undefined"
    :aria-invalid="wiring.ariaInvalid"
    :aria-describedby="wiring.describedBy"
    :data-invalid="wiring.invalid || undefined"
    :data-disabled="disabled || undefined"
    :class="
      cn(
        controlBoxClassName,
        'block min-h-[80px] resize-y p-[var(--newt-space-3)] placeholder:text-newt-text-muted',
        hidden && 'hidden',
        className
      )
    "
  />
</template>
