<script setup lang="ts">
import { computed, useAttrs, type HTMLAttributes } from "vue"

import { cn } from "@/lib/utils"

import {
  bareControlClassName,
  controlVariants,
  controlWiring,
  useFieldContext,
  type AriaInvalid,
  type ControlVariants,
} from "."

/*
 * The browser's own `<select>`, its arrow replaced by a 20px chevron. Like
 * `Input`, the box is a wrapper: `class` lands on it, every other attribute
 * on the native element.
 */
defineOptions({ inheritAttrs: false })

const {
  class: className,
  size,
  /* `undefined` means "let the field decide"; see `Input`. */
  invalid = undefined,
  id,
  disabled = false,
  ariaDescribedby,
  ariaInvalid,
} = defineProps<{
  class?: HTMLAttributes["class"]
  /** `md` is 40px tall, `sm` 32px. */
  size?: ControlVariants["size"]
  /**
   * Marks the select as failing validation. Inside a `Field`, the field's
   * `invalid` applies when this is left undefined.
   */
  invalid?: boolean
  id?: string
  disabled?: boolean
  /** Ids to describe the control with, before the field's own. */
  ariaDescribedby?: string
  ariaInvalid?: AriaInvalid
}>()

const model = defineModel<string | number>()
const attrs = useAttrs()
/* `hidden` reaches the native element, and the box hides with it. */
const boxHidden = computed(
  () => attrs.hidden !== undefined && attrs.hidden !== false
)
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
  <div
    :hidden="boxHidden"
    :data-invalid="wiring.invalid || undefined"
    :data-disabled="disabled || undefined"
    :class="cn(controlVariants({ size }), boxHidden && 'hidden', className)"
  >
    <select
      v-bind="attrs"
      v-model="model"
      :id="wiring.id"
      :disabled="disabled"
      :aria-invalid="wiring.ariaInvalid"
      :aria-describedby="wiring.describedBy"
      :class="
        cn(
          bareControlClassName,
          'w-full cursor-pointer appearance-none ps-[var(--newt-space-3)] pe-[calc(var(--newt-space-3)_+_var(--newt-space-5)_+_var(--newt-space-1))] [&>option]:bg-newt-bg-floating'
        )
      "
    >
      <slot />
    </select>
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      class="pointer-events-none absolute end-[calc(var(--newt-space-3)-1px)] top-1/2 size-[var(--newt-space-5)] -translate-y-1/2 text-newt-text-primary"
    >
      <path d="m5 8 5 5 5-5" />
    </svg>
  </div>
</template>
