<script setup lang="ts">
import {
  CheckboxIndicator,
  CheckboxRoot,
  useForwardPropsEmits,
  type CheckboxRootEmits,
  type CheckboxRootProps,
} from "reka-ui"
import { computed, type HTMLAttributes } from "vue"

import { cn } from "@/lib/utils"

import { useFieldContext } from "."

/*
 * Reka owns the behaviour: the role, the checked state, the space bar and the
 * hidden input a form reads when the checkbox carries a `name`. A 20px box,
 * a 14px tick, a dash for the mixed state.
 */
const props = defineProps<
  CheckboxRootProps & { class?: HTMLAttributes["class"] }
>()
const emits = defineEmits<CheckboxRootEmits>()

const delegated = computed(() => {
  const { class: _class, ...rest } = props
  return rest
})
const forwarded = useForwardPropsEmits(delegated, emits)

/* Inside a `Field`, it takes the id the field's `Label` points at. */
const field = useFieldContext()

/*
 * The tick and the dash are drawn along their length. Each path carries
 * `pathLength="1"`: a dash of 1 covers it, and an offset of 1.25 parks it in
 * the gap of 2, so a round cap leaves no dot. The mark draws in over
 * `--newt-duration-fast` and leaves over `--newt-duration-instant`.
 */
const markClassName =
  "[stroke-dasharray:1_2] [stroke-dashoffset:1.25] transition-[stroke-dashoffset] duration-instant ease-newt-in motion-reduce:transition-none"
</script>

<template>
  <CheckboxRoot
    v-bind="forwarded"
    :id="props.id ?? field?.controlId"
    :class="
      cn(
        'group box-border inline-flex size-[var(--newt-space-5)] shrink-0 cursor-pointer items-center justify-center rounded-[var(--newt-radius-sm)] border border-solid border-newt-border-strong bg-newt-bg-input p-0 text-newt-on-accent transition-[background-color,border-color] duration-instant ease-newt-in hover:duration-base hover:ease-newt-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-newt-focus-ring disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none enabled:hover:border-newt-text-muted',
        'data-[state=checked]:border-newt-border-subtle data-[state=checked]:bg-newt-brand data-[state=indeterminate]:border-newt-border-subtle data-[state=indeterminate]:bg-newt-brand enabled:data-[state=checked]:hover:border-newt-border-subtle enabled:data-[state=checked]:hover:bg-newt-brand-hover enabled:data-[state=indeterminate]:hover:border-newt-border-subtle enabled:data-[state=indeterminate]:hover:bg-newt-brand-hover',
        props.class
      )
    "
  >
    <!-- Mounted in every state, so the mark can draw in and out. -->
    <CheckboxIndicator force-mount class="flex">
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        width="14"
        height="14"
        fill="none"
        stroke="currentColor"
        stroke-width="2.5"
        stroke-linecap="round"
        stroke-linejoin="round"
        class="overflow-visible"
      >
        <!-- A mixed state draws a dash, so a partial group does not read as full. -->
        <path
          :class="
            cn(
              markClassName,
              'group-data-[state=checked]:duration-fast group-data-[state=checked]:ease-newt-out group-data-[state=checked]:[stroke-dashoffset:0]'
            )
          "
          d="M3 8.5 6.5 12 13 4.5"
          pathLength="1"
        />
        <path
          :class="
            cn(
              markClassName,
              'group-data-[state=indeterminate]:duration-fast group-data-[state=indeterminate]:ease-newt-out group-data-[state=indeterminate]:[stroke-dashoffset:0]'
            )
          "
          d="M4 8h8"
          pathLength="1"
        />
      </svg>
    </CheckboxIndicator>
  </CheckboxRoot>
</template>
