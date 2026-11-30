<script setup lang="ts">
import { computed, useAttrs, type HTMLAttributes, type VNode } from "vue"

import { cn } from "@/lib/utils"

import {
  accessoryClassName,
  bareControlClassName,
  controlVariants,
  controlWiring,
  useFieldContext,
  type AriaInvalid,
  type ControlVariants,
} from "."

/*
 * The box is a wrapper, so it can hold the `leading` and `trailing` slots;
 * `class` lands on it, and every other attribute on the native `<input>`.
 */
defineOptions({ inheritAttrs: false })

const {
  class: className,
  size,
  /*
   * `undefined` means "let the field decide". Vue casts an absent `boolean`
   * prop to `false` unless it has a default, so the default keeps it unset.
   */
  invalid = undefined,
  id,
  type = "text",
  disabled = false,
  ariaDescribedby,
  ariaInvalid,
} = defineProps<{
  class?: HTMLAttributes["class"]
  /** `md` is 40px tall, `sm` 32px. */
  size?: ControlVariants["size"]
  /**
   * Marks the input as failing validation: sets `aria-invalid` and the
   * danger edge. Inside a `Field`, the field's `invalid` applies when this
   * is left undefined.
   */
  invalid?: boolean
  id?: string
  type?: string
  disabled?: boolean
  /** Ids to describe the control with, before the field's own. */
  ariaDescribedby?: string
  ariaInvalid?: AriaInvalid
}>()

const slots = defineSlots<{
  /** Content before the text, such as an icon, in a square slot. */
  leading?: () => VNode[]
  /** Content after the text, such as an icon or a unit, in a square slot. */
  trailing?: () => VNode[]
}>()

const model = defineModel<string | number>()
const attrs = useAttrs()
/*
 * `hidden` reaches the native element, and the box hides with it. The class
 * matters on Tailwind v3, whose preflight hides `[hidden]` without
 * `!important`, so the `flex` of the box would win.
 */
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
  <!-- A hidden input holds a form value and draws nothing, so it has no box. -->
  <input
    v-if="type === 'hidden'"
    v-bind="attrs"
    v-model="model"
    type="hidden"
    :id="id"
    :disabled="disabled"
  />
  <div
    v-else
    :hidden="boxHidden"
    :data-invalid="wiring.invalid || undefined"
    :data-disabled="disabled || undefined"
    :class="
      cn(
        controlVariants({ size }),
        'cursor-text',
        boxHidden && 'hidden',
        slots.leading && 'ps-[var(--newt-space-1)]',
        slots.trailing && 'pe-[var(--newt-space-1)]',
        className
      )
    "
  >
    <span v-if="slots.leading" data-slot="leading" :class="accessoryClassName">
      <slot name="leading" />
    </span>
    <input
      v-bind="attrs"
      v-model="model"
      :type="type"
      :id="wiring.id"
      :disabled="disabled"
      :aria-invalid="wiring.ariaInvalid"
      :aria-describedby="wiring.describedBy"
      :class="
        cn(
          bareControlClassName,
          slots.leading ? 'ps-0' : 'ps-[var(--newt-space-3)]',
          slots.trailing ? 'pe-0' : 'pe-[var(--newt-space-3)]'
        )
      "
    />
    <span
      v-if="slots.trailing"
      data-slot="trailing"
      :class="accessoryClassName"
    >
      <slot name="trailing" />
    </span>
  </div>
</template>
