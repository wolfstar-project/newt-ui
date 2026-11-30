<script setup lang="ts">
import {
  SwitchRoot,
  SwitchThumb,
  useForwardPropsEmits,
  type SwitchRootEmits,
  type SwitchRootProps,
} from "reka-ui"
import { computed, type HTMLAttributes } from "vue"

import { cn } from "@/lib/utils"

import { useFieldContext } from "."

/*
 * Reka owns the behaviour: the role, the checked state, the space bar and the
 * hidden input a form reads when the switch carries a `name`.
 *
 * 48 x 24px, a 16px thumb 3px inside the border, 24px of travel times the
 * writing direction.
 */
const props = defineProps<
  SwitchRootProps & { class?: HTMLAttributes["class"] }
>()
const emits = defineEmits<SwitchRootEmits>()

const delegated = computed(() => {
  const { class: _class, ...rest } = props
  return rest
})
const forwarded = useForwardPropsEmits(delegated, emits)

/* Inside a `Field`, it takes the id the field's `Label` points at. */
const field = useFieldContext()
</script>

<template>
  <SwitchRoot
    v-bind="forwarded"
    :id="props.id ?? field?.controlId"
    :class="
      cn(
        'relative box-border inline-flex h-newt-control-xs w-[calc(2*var(--newt-control-xs))] shrink-0 cursor-pointer rounded-[var(--newt-radius-full)] border border-solid border-newt-border bg-newt-bg-input p-0 transition-[background-color,border-color] duration-base ease-newt-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-newt-focus-ring disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none enabled:hover:border-newt-border-strong',
        'data-[state=checked]:border-newt-border-subtle data-[state=checked]:bg-newt-brand enabled:data-[state=checked]:hover:border-newt-border-subtle enabled:data-[state=checked]:hover:bg-newt-brand-hover',
        props.class
      )
    "
  >
    <SwitchThumb
      class="absolute start-[3px] top-[3px] size-[var(--newt-space-4)] rounded-[var(--newt-radius-full)] bg-newt-text-secondary transition-[transform,background-color] duration-base ease-newt-out motion-reduce:transition-none data-[state=checked]:translate-x-[calc(var(--newt-dir)*var(--newt-space-6))] data-[state=checked]:bg-newt-on-accent"
    />
  </SwitchRoot>
</template>
