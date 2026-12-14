<script setup lang="ts">
import { computed, provide, reactive, useId, type HTMLAttributes } from "vue"

import { cn } from "@/lib/utils"

import { fieldContextKey, type HelpKind } from "."

/*
 * `invalid` marks the whole field. The controls inside read it, set
 * `aria-invalid` and take the danger edge, so a form library that only knows
 * "this field is in error" says it once rather than per control.
 */
const { class: className, invalid = false } = defineProps<{
  class?: HTMLAttributes["class"]
  invalid?: boolean
}>()

const baseId = useId()
const registered = reactive<Record<HelpKind, string | undefined>>({
  description: undefined,
  error: undefined,
})

provide(fieldContextKey, {
  controlId: `${baseId}-control`,
  descriptionId: `${baseId}-description`,
  errorId: `${baseId}-error`,
  invalid: computed(() => invalid),
  registered,
  register(kind, id) {
    registered[kind] = id
    return () => {
      if (registered[kind] === id) registered[kind] = undefined
    }
  },
})
</script>

<template>
  <div
    :data-invalid="invalid || undefined"
    :class="
      cn(
        'group/field flex min-w-0 flex-col gap-[var(--newt-space-2)]',
        className
      )
    "
  >
    <slot />
  </div>
</template>
